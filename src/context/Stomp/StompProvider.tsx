import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { StompContext } from './StompContext';
import { AuthContext } from '../Auth/AuthContext';

export const StompProvider = ({ token, children }: { token?: string | null; children: ReactNode }) => {
  const clientRef = useRef<Client | null>(null);
  const [connected, setConnected] = useState(false);
  const authContext = useContext(AuthContext);
  const effectiveToken = token ?? authContext?.token ?? null;
  const isTokenValid = (jwt: string | null) => {
    if (!jwt) return false;
    const parts = jwt.split('.');
    if (parts.length < 2) return false;
    try {
      const payload = JSON.parse(atob(parts[1]));
      if (!payload?.exp) return false;
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const sanitizedToken =
      effectiveToken && effectiveToken !== 'null' && effectiveToken !== 'undefined' ? effectiveToken : null;

    if (!sanitizedToken || !isTokenValid(sanitizedToken)) {
      if (!isTokenValid(sanitizedToken)) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
      }
      clientRef.current?.deactivate();
      clientRef.current = null;
      setConnected(false);
      return;
    }

    const bearer = `Bearer ${sanitizedToken}`;
    // Handshake interceptor expects the token in the query param; STOMP CONNECT carries the Bearer header.
    const url = `https://morago-api.habsida.net/ws?token=${encodeURIComponent(sanitizedToken)}`;

    const client = new Client({
      webSocketFactory: () => new SockJS(url),

      connectHeaders: {
        Authorization: bearer,
      },

      debug: (str) => console.log(str),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        console.log('connected');
        setConnected(true);
      },
      onStompError: (frame) => {
        console.error('Broker error:', frame.headers['message']);
        console.error('Details:', frame.body);
      },
      onWebSocketError: (err) => console.error('ws error', err),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      clientRef.current?.deactivate();
      clientRef.current = null;
      setConnected(false);
    };
  }, [effectiveToken]);

  return <StompContext.Provider value={{ client: clientRef.current, connected }}>{children}</StompContext.Provider>;
};
