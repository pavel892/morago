import { useLocation, useNavigate } from 'react-router-dom';

export default function IncomingCall() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) return null;

  return (
    <div className="incoming-call-page">
      <h3 className="green">Incoming Call</h3>
      <p>Subject: {state.themeName}</p>

      <div className="user">
        <img src="/avatar.png" />
        <p>{state.callerName}</p>
      </div>

      <div className="info">
        <span>{state.isFirst ? 'First Call' : 'Repeat Call'}</span>
        <span>{state.costPerMinute} coins</span>
        <span>1 minute</span>
      </div>

      <button
        className="accept"
        onClick={() =>
          navigate('/translator/active-call', {
            state,
          })
        }
      >
        Accept Call
      </button>

      <button className="decline">Decline</button>
    </div>
  );
}