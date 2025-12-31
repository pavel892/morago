import { useEffect } from 'react';
import logo from '../../../public/Logo Container.svg';
import './Splashscreen.css';

type SplashscreenProps = {
  onValueChange: () => void;
  isSplashscreen: boolean;
};

export default function Splashscreen({ onValueChange, isSplashscreen }: SplashscreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onValueChange();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onValueChange]);

  return (
    <div className={`splashscreen-container ${isSplashscreen ? 'splashscreen' : 'splashscreen-close'}`}>
      <img src={logo} alt="Logo" />
    </div>
  );
}
