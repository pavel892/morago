import type { RoleType } from '../context/Auth/AuthContext';
import api from './api';

export type LoginApiResponse = {
  token: string;
  id: number;
  phone: string;
  firstName?: string;
  lastName?: string;
  roles: RoleType;
  imageUrl?: string | null;
};

type FormTypes = {
  phone: string;
  password: string;
};

type FormTypesTranslatorRegister = {
  phone: string;
  password: string;
  passwordConfirm: string;
};

type FormTypesUserRegister = {
  phone: string;
  password: string;
  passwordConfirm: string;
};

type CompleteProfileFormTypes = {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  levelOfKorean: number;
  themes: string[];
  languages: string[];
};

export const userLogin = async (
  formData: FormTypes
): Promise<LoginApiResponse> => {
  const res = await api.post(
    "/auth/login",
    {
      phone: formData.phone,
      password: formData.password,
    },
    { skipAuth: true }
  );

  const { accessToken, role, user } = res.data;

  localStorage.setItem("token", accessToken);
  localStorage.setItem("role", role);
  localStorage.setItem("user", JSON.stringify(user));

  return res.data;
};

export const userRegister = async (formData: FormTypesUserRegister) => {
  try {
    const res = await api.post(
      '/auth/register',
      {
        password: formData.password,
        confirmPassword: formData.passwordConfirm,
        phone: formData.phone,
        role: 'ROLE_USER',
      },
      { skipAuth: true }
    );
    const token = res.data.token;
    localStorage.setItem('token', token);
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

export const translatorRegister = async (formData: FormTypesTranslatorRegister) => {
  try {
    const res = await api.post(
      '/auth/register',
      {
        password: formData.password,
        confirmPassword: formData.passwordConfirm,
        phone: formData.phone,
        role: 'ROLE_TRANSLATOR',
      },
      { skipAuth: true }
    );
    const token = res.data.token;
    localStorage.setItem('token', token);
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

export const getThemes = async () => {
  return [
    { id: 0, name: 'Pudonsan' },
    { id: 1, name: 'Market' },
    { id: 2, name: 'Bank' },
    { id: 3, name: 'Hospital' },
    { id: 4, name: 'Restaurant' },
    { id: 5, name: 'Taxi' },
  ];
};

export const completeTranslatorProfile = async (formData: CompleteProfileFormTypes, imageUrl: string | null) => {
  try {
    await api.patch('/translator', {
      firstName: formData.firstName,
      lastName: formData.lastName,
      imageUrl: imageUrl || null,
      levelOfKorean: formData.levelOfKorean,
      dateOfBirth: formData.dateOfBirth,
      themeIds: formData.themes.map(Number),
      languageIds: formData.languages.map(Number),
    });
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

export const uploadProfileImg = async (formData: FormData) => {
  try {
    const res = await api.post('/profile/avatar/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.path;
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

export const resetPasswordVerify = async (phone: string | null, code: string) => {
  try {
    const res = await api.post(
      '/publicResetPassword/reset/verify',
      {
        phone: phone,
        code: code,
      },
      { skipAuth: true }
    );
    return res.data;
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

export const resetPasswordRequest = async (phone: string) => {
  try {
    await api.post(
      '/publicResetPassword/reset/request',
      {
        phone: phone,
      },
      { skipAuth: true }
    );
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

export const resetPasswordConfirm = async (password: string, resetToken: string | null) => {
  try {
    await api.post(
      '/publicResetPassword/reset/confirm',
      {
        resetToken: resetToken,
        newPassword: password,
      },
      { skipAuth: true }
    );
  } catch (err: unknown) {
    if (err instanceof Error) throw new Error(err.message);
  }
};

import axios from 'axios';

const API_URL = 'https://morago-api.habsida.net/api';

export const loginAdmin = async (phone: string, password: string) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      phone: phone,
      password: password,
    });

    const token = response.data?.token;
    if (!token) throw new Error('Token not found');

    localStorage.setItem('token', response.data.access_token);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('role', 'admin');

    return response.data;
  } catch (error: any) {
    console.error('Ошибка при авторизации администратора:', error);
    throw error.response?.data || { message: 'Login failed' };
  }
};

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
