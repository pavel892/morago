import { Client } from "@stomp/stompjs";
import type { IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";

class StompService {
  private client: Client | null = null;

  connect(token: string, onConnect?: () => void) {
    if (this.client?.connected) {
      console.log("🟢 STOMP already connected");
      return;
    }

    const url = `http://localhost:8080/ws?token=${encodeURIComponent(
      `Bearer ${token}`
    )}`;

    this.client = new Client({
      webSocketFactory: () => new SockJS(url),

      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },

      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      debug: (str) => console.log("[STOMP]", str),

      onConnect: () => {
        console.log("✅ STOMP connected");
        onConnect?.();
      },

      onStompError: (frame) => {
        console.error("❌ STOMP error:", frame.headers["message"]);
        console.error("Details:", frame.body);
      },
    });

    this.client.activate();
  }

  subscribe(destination: string, callback: (msg: IMessage) => void) {
    if (!this.client || !this.client.connected) {
      console.warn("⚠ STOMP not connected. Skip subscribe:", destination);
      return;
    }

    this.client.subscribe(destination, callback);
  }

  send(destination: string, body: any) {
    if (!this.client || !this.client.connected) {
      console.warn("⚠ STOMP not connected. Cannot send:", destination);
      return;
    }

    this.client.publish({
      destination,
      body: JSON.stringify(body),
    });
  }

  disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.client = null;
      console.log("🔌 STOMP disconnected");
    }
  }
}

export const stompService = new StompService();