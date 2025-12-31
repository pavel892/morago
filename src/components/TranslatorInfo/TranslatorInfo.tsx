import './TranslatorInfo.css';

type TranslatorInfoProps = {
  name?: string;
  firstName?: string;
  lastName?: string;
  themes?: string;
  rating?: number;
  hasRating?: boolean;
};

export default function TranslatorInfo({ name, firstName, lastName, themes, rating, hasRating }: TranslatorInfoProps) {
  return (
    <div className="translator-info">
      <div className="translator-profile-no-image"></div>

      <div className="translator-details">
        {name && (
          <p
            style={{
              color: '#191d31',
              fontWeight: '500',
              fontSize: '14px',
            }}
          >
            {name}
          </p>
        )}
        {firstName && lastName && (
          <p
            style={{
              color: '#191d31',
              fontWeight: '500',
              fontSize: '14px',
            }}
          >
            {firstName} {lastName}
          </p>
        )}
        {themes && <p style={{ color: '#a7a9b7', fontWeight: '500', fontSize: '14px' }}>{themes}</p>}

        {hasRating && (
          <div style={{ display: 'flex', gap: '4px' }}>
            <img src="../../public/user-pages-images/star-icon.svg" alt="star icon" />
            <p style={{ color: '#a7a9b7', fontWeight: '500', fontSize: '14px' }}>{rating}</p>
          </div>
        )}
      </div>
    </div>
  );
}
