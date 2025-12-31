import api from "../services/api";

export function updateCallRating(callId: number, value: number) {
  return api.put(`/admin/calls/${callId}/rating?value=${value}`);
}