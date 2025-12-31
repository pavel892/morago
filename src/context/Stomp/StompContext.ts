import type { Client } from '@stomp/stompjs';
import { createContext } from 'react';

export const StompContext = createContext<{
  client: Client | null;
  connected: boolean;
} | null>(null);
