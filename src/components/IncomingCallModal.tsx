import { useWebRTC } from '../context/WebRTC/useWebRTC';

export default function IncomingCallModal() {
  const { incomingCall, currentCall, acceptCall, rejectCall } = useWebRTC();

  if (!incomingCall || !currentCall) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '20px',
          width: '320px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
          textAlign: 'center',
        }}
      >
        <p style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#191D31' }}>Incoming call</p>
        <p style={{ color: '#6B7280', marginBottom: '20px' }}>
          Call ID: {currentCall.callId} | From user: {currentCall.toUserId}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '8px',
              border: 'none',
              background: '#3AB500',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
            onClick={() => {
              acceptCall(currentCall.callId, currentCall.toUserId);
            }}
          >
            Accept
          </button>
          <button
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid #B50000',
              background: '#fff',
              color: '#B50000',
              fontWeight: 600,
              cursor: 'pointer',
            }}
            onClick={() => rejectCall(currentCall.callId, currentCall.toUserId)}
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
