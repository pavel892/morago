import { useEffect, useRef } from 'react';
import { useWebRTC } from '../context/WebRTC/useWebRTC';

export default function CallSession() {
  const { remoteStream, endCall, inCall } = useWebRTC();

  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  if (!inCall) return null;

  return (
    <div
      style={{
        border: '1px solid #191D31',
        borderRadius: '5px',
        padding: '20px',
        height: '200px',
      }}
    >
      <audio ref={remoteAudioRef} autoPlay />

      <button
        onClick={endCall}
        style={{
          border: '1px solid #B50000',
          borderRadius: '5px',
          width: '80px',
          height: '30px',
          color: '#B50000',
          marginTop: '130px',
        }}
      >
        End call
      </button>
    </div>
  );
}
