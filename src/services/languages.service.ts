import api from './api';

export type Language = {
  id: number;
  name: string;
};

export const getLanguages = async (): Promise<Language[]> => {
  const res = await api.get('/api/languages');
  return res.data;
};
