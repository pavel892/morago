import api from "../services/api";
import axios from "axios";

// ================== AUTH ==================
const api = axios.create({
  baseURL: "https://morago-api.habsida.net",
  withCredentials: true, // ✅ включаем поддержку cookie-сессии
});

// ✅ Вход администратора

// ================== TRANSLATORS ==================

// ✅ Получить список переводчиков
export const getTranslators = async () => {
  const res = await api.get("/admin/translators");
  return res.data.data;
};

// ✅ Подтвердить вывод средств переводчику
export const approveWithdrawal = async (translatorId: number) => {
  const res = await api.post("/admin/approveWithdrawal", { translatorId });
  return res.data;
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