import { createContext } from 'react';

export const WebRTCContext = createContext<{
  init: () => Promise<void>;
  sendOffer: (callId: number, toUserId: number, localSdp: RTCSessionDescriptionInit) => Promise<void>;
  sendAnswer: (answer: RTCSessionDescriptionInit, callId: number, toUserId: number) => void;
  sendIce: (candidate: RTCIceCandidate) => void;
  startCall: (callId: number, toUserId: number) => Promise<void>;
  acceptCall: (callId: number, fromUserId: number) => Promise<void>;
  rejectCall: (callId: number, toUserId: number) => void;
  endCall: () => void;
  toggleVideo: () => void;
  toggleAudio: () => void;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  inCall: boolean;
  incomingCall: boolean;
  currentCall: { callId: number; toUserId: number } | null;
  connected: boolean;
} | null>(null);
