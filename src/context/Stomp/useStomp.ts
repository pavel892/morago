import { useContext } from 'react';
import { StompContext } from './StompContext';

export const useStomp = () => {
  const context = useContext(StompContext);
  if (!context) throw new Error('Stomp context error');
  return context;
};
