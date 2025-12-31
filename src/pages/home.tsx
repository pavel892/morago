import { useState } from 'react';
import Onboarding from '../components/Onboarding/Onboarding';
import Splashscreen from '../components/Splashscreen/Splashscreen';

export default function Home() {
  const [isSplashscreen, setSplashscreen] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  function splashscreenSet() {
    setFadeOut(true);
    setTimeout(() => setSplashscreen(false), 2000);
  }
  return (
    <div style={{ display: 'relative' }}>
      <Onboarding />
      {isSplashscreen && <Splashscreen onValueChange={splashscreenSet} isSplashscreen={!fadeOut} />}
    </div>
  );
}
