import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScreenStylesHandler() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;

    document.body.classList.add('mobile-screen');

    return () => {
      document.body.classList.remove('mobile-screen');
    };
  }, [location]);

  return null;
}
