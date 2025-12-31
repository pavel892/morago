import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
    skipHeaders?: boolean;
  }

  export interface InternalAxiosRequestConfig {
    skipAuth?: boolean;
    skipHeaders?: boolean;
  }
}

const api = axios.create({
  baseURL: 'https://morago-api.habsida.net',
  timeout: 10000,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (config.skipHeaders) return config;

    config.headers = config.headers ?? {};

    const token = localStorage.getItem('token');
    if (!config.skipAuth && token) {
      config.headers.Authorization = `bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(error)
);

export default api;
