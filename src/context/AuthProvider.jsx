import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getMe, login, logout as clearSession, register } from '../api/auth';
import { getAccessToken } from '../api/tokenStorage';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(getAccessToken()));
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    if (!getAccessToken()) return undefined;

    getMe()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const loginUser = useCallback(async (credentials) => {
    const profile = await login(credentials);
    setUser(profile);
    queryClient.removeQueries({ queryKey: ['bookings'] });
    return profile;
  }, [queryClient]);

  const registerUser = useCallback((credentials) => register(credentials), []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    queryClient.removeQueries({ queryKey: ['bookings'] });
  }, [queryClient]);

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    login: loginUser,
    register: registerUser,
    logout,
  }), [user, isLoading, loginUser, registerUser, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
