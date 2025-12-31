import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './context/Auth/AuthProvider.tsx';
import { StompProvider } from './context/Stomp/StompProvider.tsx';
import { WebRTCProvider } from './context/WebRTC/WebRTCProvider.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <StompProvider>
        <WebRTCProvider>
          <App />
        </WebRTCProvider>
      </StompProvider>
    </AuthProvider>
  </StrictMode>
);
