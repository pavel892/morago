import axios from "axios";

const api = axios.create({
  baseURL: "https://morago-api.habsida.net",
});

// ✅ автоматически подставляем токен
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ Получить список переводчиков
export const getTranslators = async () => {
  const res = await api.get("/admin/getTranslators");
  return res.data.data;
};

// ✅ Подтвердить вывод средств
export const approveWithdrawal = async (translatorId: number) => {
  const res = await api.post("/admin/approveWithdrawal", {
    translatorId,
  });
  return res.data;
};