import api from "../services/api";
import axios from "axios";


// ================== TRANSLATORS ==================

// ✅ Получить список переводчиков
export const getTranslators = async () => {
  const res = await api.get("/admin/translators");
  return res.data.data;
};

// ✅ Подтвердить вывод средств переводчику
export const getWithdrawRequestByTranslator = (userId: number) => {
  return api.get("/admin/withdrawals", {
    params: { userId },
  });
};

// ✅ ПРАВИЛЬНОЕ подтверждение withdrawal
export const approveWithdrawal = (withdrawalId: number) => {
  return api.put(`/admin/withdrawals/${withdrawalId}`);
};

// ✅ Сменить статус переводчика (Verified / Unverified)
export const changeTranslatorStatus = async (translatorId: number, status: string) => {
  const res = await api.post("/admin/changeTranslatorStatus", {
    translatorId,
    status,
  });
  return res.data;
};

// ================== USERS ==================

// ✅ Получить список пользователей
export const getUsers = async () => {
  const res = await api.get("/admin/getUserProfiles");
  return res.data.data;
};

// ✅ Подтвердить запрос на пополнение баланса (Charge Request)
export const approveUserDeposit = async (userId: number) => {
  const res = await api.post("/admin/approveDeposit", { userId });
  return res.data;
};

export async function requestWithdrawal(translatorId: number) {
  return api.post(`/admin/translator/createWithdrawal`, {
    translatorId: translatorId
  });
}

export async function getTranslatorCallHistory(translatorId: number) {
  return api.get(`/admin/translator/call-history/${translatorId}`);
}

export async function getTranslatorWithdrawHistory(translatorId: number) {
  return api.get(`/admin/translator/withdraw-history/${translatorId}`);
}