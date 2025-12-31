import Rating from '../Rating';
import TranslatorInfo from '../TranslatorInfo/TranslatorInfo';
import './TranslatorCard.css';

type TranslatorCardProps = {
  name: string;
  themes: string;
  rating: number;
  date?: string;
  id: number;
  onClick?: (id: number) => void;
};

export default function TranslatorCard({ name, themes, rating, date, id, onClick }: TranslatorCardProps) {
  return (
    <div
      className="translator-card-container"
      onClick={() => {
        if (onClick) onClick(id);
      }}
    >
      <TranslatorInfo name={name} themes={themes} />
      <div className="rating-container">
        <Rating initialValue={rating} disabled />
      </div>

      <div>
        <p className="date">{date}</p>
      </div>
    </div>
  );
}
