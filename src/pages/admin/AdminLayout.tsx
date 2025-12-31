import { useEffect } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { stompService } from "../../services/stompService";


export default function AdminLayout() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // 🔐 защита админки
  if (!token || role !== "ROLE_ADMIN") {
    return <Navigate to="/admin/login" replace />;
  }

  useEffect(() => {
    // 🟢 подключаем WebSocket один раз
    stompService.connect(token, () => {
      console.log("✅ STOMP connected (ADMIN)");

      stompService.subscribe("/user/topic/notification", (msg) => {
        try {
          const data = JSON.parse(msg.body);
          alert(`🔔 ${data.title}\n${data.text}`);
        } catch {
          console.log("🔔 Notification:", msg.body);
        }
      });

      stompService.subscribe("/user/queue/call-started", (msg) =>
        console.log("📞 CALL STARTED:", msg.body)
      );

      stompService.subscribe("/user/queue/call-ended", (msg) =>
        console.log("🔚 CALL ENDED:", msg.body)
      );

      stompService.subscribe("/user/queue/call-rejected", (msg) =>
        console.log("❌ CALL REJECTED:", msg.body)
      );

      stompService.subscribe("/user/queue/call-timeout", (msg) =>
        console.log("⏰ CALL MISSED:", msg.body)
      );

      // WebRTC сигналы
      stompService.subscribe("/user/queue/webrtc/offer", (msg) =>
        console.log("📡 OFFER:", JSON.parse(msg.body))
      );

      stompService.subscribe("/user/queue/webrtc/answer", (msg) =>
        console.log("📡 ANSWER:", JSON.parse(msg.body))
      );

      stompService.subscribe("/user/queue/webrtc/ice", (msg) =>
        console.log("❄ ICE:", JSON.parse(msg.body))
      );
    });

    return () => {
      stompService.disconnect();
    };
  }, [token]);

  return <Outlet />;
}