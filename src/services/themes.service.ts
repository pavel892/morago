import api from './api';

export type Theme = {
  id: number;
  name: string;
};

export const getTranslatorThemes = async (): Promise<Theme[]> => {
  const res = await api.get('/translator/themes', {
    params: {
      page: 0,
      size: 100,
      sortBy: 'id',
      sortDirection: 'ASC',
    },
  });

  return res.data.content;
};