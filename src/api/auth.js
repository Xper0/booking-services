import apiClient from './client';
import { clearTokens, saveTokens } from './tokenStorage';

export async function login(credentials) {
  const { data } = await apiClient.post('/api/auth/login', credentials);
  saveTokens(data);
  return data.user;
}

export async function register(credentials) {
  const { data } = await apiClient.post('/api/auth/register', credentials);
  return data.user;
}

export async function getMe() {
  const { data } = await apiClient.get('/api/auth/me');
  return data;
}

export function logout() {
  clearTokens();
}
