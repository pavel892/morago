import { useRef, useState } from 'react';
import image1 from '../../../public/background - 1.png';
import image2 from '../../../public/background - 2.png';
import image3 from '../../../public/background - 3.png';
import Button from '../Button';
import './Onboarding.css';
import '../../i18n';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const slides = [image1, image2, image3];
  const [current, setCurrent] = useState(0);
  const touchStart = useRef(0);
  const touchEnd = useRef(0);
  const navigate = useNavigate();

  const { t } = useTranslation('onboarding');

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStart.current = e.touches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    touchEnd.current = e.touches[0].clientX;
  };
  const handleTouchEnd = () => {
    const diff = touchStart.current - touchEnd.current;
    if (diff > 50) setCurrent(current === slides.length - 1 ? 0 : current + 1);
    else if (diff < -50) setCurrent(current === 0 ? slides.length - 1 : current - 1);
  };

  return (
    <div className="onboarding-container">
      <div
        className="slider-container"
        style={{ transform: `translateX(-${current * 100}%)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {slides.map((src, index) => (
          <div key={index} className="slide">
            <img src={src} alt={`Slide ${index}`} />
          </div>
        ))}
      </div>

      <div className="main-text-container-onboarding">
        {current === 0 && <p>{t('heading_first')}</p>}
        {current === 1 && <p>{t('heading_second')}</p>}
        {current === 2 && <p>{t('heading_third')}</p>}
      </div>

      <div className="text-container-onboarding">
        {current === 0 && <p>{t('heading_two_first')}</p>}
        {current === 1 && <p>{t('heading_two_second')}</p>}
        {current === 2 && <p>{t('heading_two_third')}</p>}
      </div>

      <div className="slides">
        {slides.map((_, index) => (
          <span key={index} onClick={() => setCurrent(index)} className={`${current === index ? 'active' : ''}`}></span>
        ))}
      </div>

      <div className="buttons-container-onboarding">
        <Button text={t('login_btn')} className="login-button-onboarding" onClick={() => navigate('/login')} />
        <Button
          text={t('sign_up_btn')}
          className="signup-button-onboarding"
          onClick={() => navigate('/register-user')}
        />
        <Button
          text={t('translator_btn')}
          className="translator-button-onboarding"
          onClick={() => navigate('/register-translator')}
        />
      </div>
    </div>
  );
}
