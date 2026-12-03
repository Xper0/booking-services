import axios from 'axios';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from './tokenStorage';
import { USE_MOCK } from '../utils/env';

const apiUrl = USE_MOCK ? '' : (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const apiClient = axios.create({
  baseURL: apiUrl,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

function rejectAuthentication() {
  clearTokens();
  window.dispatchEvent(new Event('auth:logout'));
}

apiClient.interceptors.response.use(
  (response) => {
    if (response.headers?.['content-type']?.includes('text/html')) {
      const error = new Error('API вернул HTML вместо JSON. Проверьте VITE_USE_MOCK и VITE_API_URL.');
      error.response = response;
      return Promise.reject(error);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const isAuthRequest = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh']
      .some((path) => originalRequest?.url?.includes(path));

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry || isAuthRequest) {
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      rejectAuthentication();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios.post(`${apiUrl}/api/auth/refresh`, { refresh_token: refreshToken })
          .then(({ data }) => {
            saveTokens(data);
            return data.access_token;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const accessToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      rejectAuthentication();
      return Promise.reject(refreshError);
    }
  },
);

export default apiClient;
