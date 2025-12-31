import StarRating from '../../public/Star-rating.svg';
import StarEmpty from '../../public/Star-empty.svg';
import { useState } from 'react';

type RatingProps = {
  initialValue?: number;
  onChange?: (value: number) => void;
  disabled?: boolean;
};

export default function Rating({ initialValue = 0, onChange, disabled = false }: RatingProps) {
  const [rating, setRating] = useState<number>(initialValue);

  const handleClick = (value: number) => {
    if (disabled) return;

    const newRating = rating === value ? 0 : value;
    setRating(newRating);
    if (onChange) onChange(newRating);
  };
  return (
    <div style={{ display: 'flex' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        return (
          <img
            key={star}
            src={star <= rating ? StarRating : StarEmpty}
            alt="star"
            onClick={() => {
              handleClick(star);
            }}
          />
        );
      })}
    </div>
  );
}
