import axios from 'axios';

const STORAGE_KEY = 'farmacia_auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  try {
    const crudo = localStorage.getItem(STORAGE_KEY);
    const sesion = crudo ? JSON.parse(crudo) : null;
    if (sesion?.token) {
      config.headers.Authorization = `Bearer ${sesion.token}`;
    }
  } catch (err) {
    // sesion invalida en localStorage, se envia la peticion sin token
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEY);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
