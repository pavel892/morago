import './callCard.css';

export type CallCardData = {
  name: string;
  subject: string;
  price: number;
  duration: string;
  date: string;
  callId: number;
  toUserId: number;
};

type Props = {
  data: CallCardData;
  onClick: () => void;
};

export default function CallCard({ data, onClick }: Props) {
  return (
    <div
      className="call-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
    >
      <img src="/avatar.png" className="call-card-avatar" alt="avatar" />

      <div className="call-card-center">
        <p className="call-card-name">{data.name}</p>
        <span className="call-card-subject">{data.subject}</span>
      </div>

      <div className="call-card-right">
        <p>{data.price} won</p>
        <span>{data.duration}</span>
      </div>
    </div>
  );
}