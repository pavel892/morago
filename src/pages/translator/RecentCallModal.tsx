import { useNavigate } from 'react-router-dom';
import { useWebRTC } from '../../context/WebRTC/useWebRTC';
import type { CallCardData } from './CallCard';

type Props = {
  call: CallCardData;
  onClose: () => void;
};

export default function RecentCallModal({ call, onClose }: Props) {
  const navigate = useNavigate();
  const { acceptCall, rejectCall } = useWebRTC();

  if (!call) return null;

  const handleAccept = async () => {
    try {
      if (call.callId != null && call.toUserId != null) {
        const callId = Number(call.callId);
        const toUserId = Number(call.toUserId);

        if (!Number.isNaN(callId) && !Number.isNaN(toUserId)) {
          await acceptCall(callId, toUserId);
        }
      }
    } catch (e) {
      console.error('acceptCall error:', e);
    } finally {
      onClose();
      navigate('/translator/active-call');
    }
  };

  const handleDecline = async () => {
    try {
      if (call.callId != null && call.toUserId != null) {
        const callId = Number(call.callId);
        const toUserId = Number(call.toUserId);

        if (!Number.isNaN(callId) && !Number.isNaN(toUserId)) {
          await rejectCall(callId, toUserId);
        }
      }
    } catch (e) {
      console.error('rejectCall error:', e);
    } finally {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 12,
      }}
      onClick={handleDecline}
    >
      <div
        style={{
          background: '#fff',
          width: '100%',
          maxWidth: 380,
          borderRadius: 16,
          padding: 20,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p style={{ color: '#3AB500', fontWeight: 600, margin: 0 }}>
          Incoming Call
        </p>

        <p style={{ marginTop: 6, color: '#6B7280' }}>
          Subject: {call.subject}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', marginTop: 16 }}>
          <img
            src="/avatar.png"
            style={{ width: 56, height: 56, borderRadius: '50%' }}
            alt="avatar"
          />
          <p style={{ marginLeft: 12, fontWeight: 600, color: '#191D31' }}>
            {call.name}
          </p>
        </div>

        <div style={{ marginTop: 16, color: '#191D31' }}>
          <p style={{ margin: 0 }}>First Call</p>
          <p style={{ margin: '6px 0' }}>{call.price} coins</p>
          <p style={{ margin: 0, color: '#6B7280' }}>Status</p>
          <p style={{ margin: '6px 0' }}>{call.duration}</p>
        </div>

        <button
          onClick={handleAccept}
          style={{
            marginTop: 20,
            width: '100%',
            height: 44,
            background: '#3AB500',
            color: '#fff',
            borderRadius: 12,
            border: 'none',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Accept Call
        </button>

        <button
          onClick={handleDecline}
          style={{
            marginTop: 10,
            width: '100%',
            height: 44,
            background: '#fff',
            borderRadius: 12,
            border: '1px solid #D1D5DB',
            cursor: 'pointer',
          }}
        >
          Decline
        </button>
      </div>
    </div>
  );
}