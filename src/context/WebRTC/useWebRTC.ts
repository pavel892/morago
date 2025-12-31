import { useContext } from 'react';
import { WebRTCContext } from './WebRTCContext';

export const useWebRTC = () => {
  const context = useContext(WebRTCContext);
  if (!context) throw new Error('WebRTC context error');
  return context;
};
