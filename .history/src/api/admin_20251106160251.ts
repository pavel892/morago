import axios from "axios";

const api = axios.create({
  baseURL: "https://morago-api.habsida.net",
  withCredentials: true, // ✅ добавляем
});

// ❌ Удаляем interceptor Authorization — он НЕ нужен
// api.interceptors.request.use(...);

// ✅ Получить список переводчиков
export const getTranslators = async () => {
  const res = await api.get("/admin/getTranslators");
  return res.data.data;
};

// ✅ Подтвердить вывод средств
export const approveWithdrawal = async (translatorId: number) => {
  const res = await api.post("/admin/approveWithdrawal", { translatorId });
  return res.data;
};import axios from "axios";

const api = axios.create({
  baseURL: "https://morago-api.habsida.net",
  withCredentials: true, // ✅ добавляем
});

// ❌ Удаляем interceptor Authorization — он НЕ нужен
// api.interceptors.request.use(...);

// ✅ Получить список переводчиков
export const getTranslators = async () => {
  const res = await api.get("/admin/getTranslators");
  return res.data.data;
};

// ✅ Подтвердить вывод средств
export const approveWithdrawal = async (translatorId: number) => {
  const res = await api.post("/admin/approveWithdrawal", { translatorId });
  return res.data;
};