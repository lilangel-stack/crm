import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { authService } from '../../services/auth.service';
import {
  registerAccessTokenProvider,
  registerUnauthorizedRefreshHandler,
} from '../../services/http-client';
import type { AuthUser, LoginPayload, RegisterPayload } from '../../types/auth.types';
import { AuthContext } from './auth.context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const accessTokenRef = useRef<string | null>(null);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setUser(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const session = await authService.refresh();
      accessTokenRef.current = session.accessToken;
      setUser(session.user);
      return session.accessToken;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    registerAccessTokenProvider(() => accessTokenRef.current);
    registerUnauthorizedRefreshHandler(refreshSession);

    let mounted = true;
    void refreshSession().finally(() => {
      if (mounted) {
        setIsBootstrapping(false);
      }
    });

    return () => {
      mounted = false;
      registerAccessTokenProvider(() => null);
      registerUnauthorizedRefreshHandler(null);
    };
  }, [refreshSession]);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const session = await authService.login(payload);
    accessTokenRef.current = session.accessToken;
    setUser(session.user);
    return session.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const session = await authService.register(payload);
    accessTokenRef.current = session.accessToken;
    setUser(session.user);
    return session.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const hasRole = useCallback(
    (role: string): boolean => Boolean(user?.roles.includes(role)),
    [user],
  );

  const hasPermission = useCallback(
    (permission: string): boolean => Boolean(user?.permissions.includes(permission)),
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      register,
      logout,
      hasRole,
      hasPermission,
    }),
    [user, isBootstrapping, login, register, logout, hasRole, hasPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
