import { stompService } from "./stompService";

export const webrtcCommands = {
  sendOffer(callId: number, toUserId: number, sdp: string) {
    stompService.send("/app/webrtc/offer", {
      callId,
      toUserId,
      sdp,
    });
  },

  sendAnswer(callId: number, toUserId: number, sdp: string) {
    stompService.send("/app/webrtc/answer", {
      callId,
      toUserId,
      sdp,
    });
  },

  sendIce(callId: number, toUserId: number, candidate: any) {
    stompService.send("/app/webrtc/ice", {
      callId,
      toUserId,
      candidate,
    });
  },

  accept(callId: number) {
    stompService.send("/app/call/accept", { callId });
  },

  reject(callId: number) {
    stompService.send("/app/call/reject", { callId });
  },

  end(callId: number) {
    stompService.send("/app/call/end", { callId });
  },
};