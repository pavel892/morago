import { useEffect, useRef, useState } from 'react';
import { useStomp } from '../Stomp/useStomp';
import type { StompSubscription } from '@stomp/stompjs';
import { WebRTCContext } from './WebRTCContext';

type WebRTCOffer = {
  callId: number;
  sdp: RTCSessionDescriptionInit;
  fromUserId: number;
};

type WebRTCAnswer = {
  sdp: RTCSessionDescriptionInit;
};

type WebRTCIce = {
  candidate: RTCIceCandidateInit;
};

export const WebRTCProvider = ({ children }: { children: React.ReactNode }) => {
  const { client, connected } = useStomp();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [inCall, setInCall] = useState(false);
  const [incomingCall, setIncomingCall] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const currentCallRef = useRef<{ callId: number; toUserId: number } | null>(null);
  const offerSubRef = useRef<StompSubscription | null>(null);
  const answerSubRef = useRef<StompSubscription | null>(null);
  const iceSubRef = useRef<StompSubscription | null>(null);
  const callStartedSubRef = useRef<StompSubscription | null>(null);
  const callEndedSubRef = useRef<StompSubscription | null>(null);
  const callRejectedSubRef = useRef<StompSubscription | null>(null);
  const callTimeOutSubRef = useRef<StompSubscription | null>(null);

  const [currentCall, setCurrentCall] = useState<{ callId: number; toUserId: number } | null>(null);

  const init = async () => {
    if (!client || !connected) return;
    if (pcRef.current) return;

    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    pcRef.current = pc;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
      setLocalStream(stream);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    } catch (err) {
      console.error(err);
    }

    const remote = new MediaStream();
    setRemoteStream(remote);

    pc.ontrack = (e) => {
      e.streams[0].getTracks().forEach((track) => {
        if (!remote.getTracks().some((t) => t.id === track.id)) {
          remote.addTrack(track);
        }
      });
    };

    pc.onicecandidate = (e) => {
      if (e.candidate) sendIce(e.candidate);
    };
  };

  useEffect(() => {
    if (!client || !connected) return;

    const incomingCallSub = client.subscribe('/user/queue/incoming-call', (msg) => {
      console.log('Received incoming call on /user/queue/incoming-call');
      const payload = JSON.parse(msg.body);
      // Backend payload has callerId/translators; callerId is the target for replies.
      const { callId, callerId } = payload;
      currentCallRef.current = { callId, toUserId: callerId };
      setCurrentCall({ callId, toUserId: callerId });
      setIncomingCall(true);
    });
    const incomingCallFallback = client.subscribe('/queue/incoming-call', (msg) => {
      console.log('Received incoming call on /queue/incoming-call');
      const payload = JSON.parse(msg.body);
      const { callId, callerId } = payload;
      currentCallRef.current = { callId, toUserId: callerId };
      setCurrentCall({ callId, toUserId: callerId });
      setIncomingCall(true);
    });

    offerSubRef.current = client.subscribe('/user/queue/webrtc/offer', (msg) => {
      console.log('Received offer on /user/queue/webrtc/offer');
      handleOffer(JSON.parse(msg.body));
    });
    answerSubRef.current = client.subscribe('/user/queue/webrtc/answer', (msg) => {
      console.log('Received answer on /user/queue/webrtc/answer');
      handleAnswer(JSON.parse(msg.body));
    });
    iceSubRef.current = client.subscribe('/user/queue/webrtc/ice', (msg) => {
      console.log('Received ice on /user/queue/webrtc/ice');
      handleIce(JSON.parse(msg.body));
    });
    // Fallback in case backend sends without the /user prefix
    const offerFallback = client.subscribe('/queue/webrtc/offer', (msg) => {
      console.log('Received offer on /queue/webrtc/offer');
      handleOffer(JSON.parse(msg.body));
    });
    const answerFallback = client.subscribe('/queue/webrtc/answer', (msg) => {
      console.log('Received answer on /queue/webrtc/answer');
      handleAnswer(JSON.parse(msg.body));
    });
    const iceFallback = client.subscribe('/queue/webrtc/ice', (msg) => {
      console.log('Received ice on /queue/webrtc/ice');
      handleIce(JSON.parse(msg.body));
    });

    callStartedSubRef.current = client.subscribe('/user/queue/call-started', (msg) => {
      console.log('Call started', msg.body);
      const { callId, fromUserId } = JSON.parse(msg.body);
      setCurrentCall({ callId, toUserId: fromUserId });
    });
    callEndedSubRef.current = client.subscribe('/user/queue/call-ended', (msg) => console.log('Call ended', msg.body));
    callRejectedSubRef.current = client.subscribe('/user/queue/call-rejected', (msg) =>
      console.log('Call rejected', msg.body)
    );
    callTimeOutSubRef.current = client.subscribe('/user/queue/call-timeout', (msg) =>
      console.log('Call timeout', msg.body)
    );

    return () => {
      incomingCallSub.unsubscribe();
      incomingCallFallback.unsubscribe();
      offerSubRef.current?.unsubscribe();
      answerSubRef.current?.unsubscribe();
      iceSubRef.current?.unsubscribe();
      offerFallback.unsubscribe();
      answerFallback.unsubscribe();
      iceFallback.unsubscribe();
      callStartedSubRef.current?.unsubscribe();
      callEndedSubRef.current?.unsubscribe();
      callRejectedSubRef.current?.unsubscribe();
      callTimeOutSubRef.current?.unsubscribe();
    };
  }, [client, connected]);

  const handleOffer = async ({ callId, sdp, fromUserId }: WebRTCOffer) => {
    setInCall(false);
    setIncomingCall(true);
    if (!pcRef.current) await init();

    currentCallRef.current = { callId, toUserId: fromUserId };

    setCurrentCall({ callId, toUserId: fromUserId });

    if (!pcRef.current) {
      console.error('Peer connection not ready to handle offer');
      return;
    }

    try {
      await pcRef.current.setRemoteDescription(sdp);
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      sendAnswer(answer, callId, fromUserId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAnswer = async ({ sdp }: WebRTCAnswer) => {
    if (!pcRef.current) return;

    try {
      await pcRef.current.setRemoteDescription(sdp);
    } catch (err) {
      console.error(err);
    }
  };

  const handleIce = async ({ candidate }: WebRTCIce) => {
    if (!candidate || !pcRef.current) return;

    try {
      await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error(err);
    }
  };

  const sendOffer = async (callId: number, toUserId: number, localSdp: RTCSessionDescriptionInit) => {
    if (!client) return;
    client.publish({ destination: '/app/webrtc/offer', body: JSON.stringify({ callId, toUserId, sdp: localSdp }) });
  };

  const sendAnswer = async (answer: RTCSessionDescriptionInit, callId: number, toUserId: number) => {
    if (!client) return;
    client.publish({ destination: '/app/webrtc/answer', body: JSON.stringify({ callId, toUserId, sdp: answer }) });
  };

  const sendIce = async (candidate: RTCIceCandidate) => {
    if (!client) return;
    if (!currentCallRef.current) return;

    const { callId, toUserId } = currentCallRef.current;

    client.publish({ destination: '/app/webrtc/ice', body: JSON.stringify({ callId, toUserId, candidate }) });
  };

  const startCall = async (callId: number, toUserId: number) => {
    if (!client || !connected) {
      console.error('WebSocket is not connected yet; cannot start call');
      return;
    }

    setInCall(true);
    setIncomingCall(false);
    currentCallRef.current = { callId, toUserId };

    if (!pcRef.current) {
      await init();
    }

    if (!pcRef.current) {
      console.error('Peer connection not initialized; aborting call start');
      return;
    }

    try {
      const offer = await pcRef.current!.createOffer();
      await pcRef.current!.setLocalDescription(offer);

      sendOffer(callId, toUserId, offer);
    } catch (err) {
      console.error(err);
    }
  };

  const acceptCall = async (callId: number, fromUserId: number) => {
    setInCall(true);
    setIncomingCall(false);
    currentCallRef.current = { callId, toUserId: fromUserId };

    await init();

    client?.publish({
      destination: '/app/call/accept',
      body: JSON.stringify({ callId, toUserId: fromUserId }),
    });
  };

  const rejectCall = (callId: number, toUserId: number) => {
    client?.publish({
      destination: '/app/call/reject',
      body: JSON.stringify({ callId, toUserId }),
    });
    setInCall(false);
    setIncomingCall(false);
    endCall();
  };

  const endCall = () => {
    setInCall(false);
    setIncomingCall(false);
    setCurrentCall(null);
    const callId = currentCallRef.current?.callId;

    if (callId) {
      client?.publish({
        destination: '/app/call/end',
        body: JSON.stringify({ callId }),
      });
    }

    currentCallRef.current = null;

    pcRef.current?.close();
    pcRef.current = null;

    localStream?.getTracks().forEach((t) => t.stop());
    remoteStream?.getTracks().forEach((t) => t.stop());

    setLocalStream(null);
    setRemoteStream(new MediaStream());
  };

  const toggleVideo = () => localStream?.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
  const toggleAudio = () => localStream?.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));

  useEffect(() => {
    return () => {
      setInCall(false);
      setIncomingCall(false);
      offerSubRef.current?.unsubscribe();
      answerSubRef.current?.unsubscribe();
      iceSubRef.current?.unsubscribe();
      callStartedSubRef.current?.unsubscribe();
      callEndedSubRef.current?.unsubscribe();
      callRejectedSubRef.current?.unsubscribe();
      callTimeOutSubRef.current?.unsubscribe();

      currentCallRef.current = null;

      pcRef.current?.close();
      pcRef.current = null;

      localStream?.getTracks().forEach((t) => t.stop());
      remoteStream?.getTracks().forEach((t) => t.stop());

      setLocalStream(null);
      setRemoteStream(new MediaStream());
    };
  }, []);

  return (
    <WebRTCContext.Provider
      value={{
        init,
        sendOffer,
        sendAnswer,
        sendIce,
        startCall,
        acceptCall,
        rejectCall,
        endCall,
        toggleVideo,
        toggleAudio,
        localStream,
        remoteStream,
        inCall,
        incomingCall,
        currentCall,
        connected,
      }}
    >
      {children}
    </WebRTCContext.Provider>
  );
};
