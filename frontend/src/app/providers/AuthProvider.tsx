import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { authService } from '../../services/auth.service';
import {
  registerAccessTokenProvider,
  registerUnauthorizedRefreshHandler,
} from '../../services/http-client';
import { notificationsService } from '../../services/notifications.service';
import { reportsService } from '../../services/reports.service';
import type { AuthUser, LoginPayload, RegisterPayload } from '../../types/auth.types';
import { AuthContext } from './auth.context';

const SESSION_HINT_KEY = 'crm_has_session';

function setSessionHint(active: boolean): void {
  try {
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage access errors in private browsing contexts
  }
}

function shouldAttemptInitialRefresh(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname;
  const isProtectedPath =
    path.startsWith('/admin') || path.startsWith('/employee') || path.startsWith('/client');
  if (isProtectedPath) {
    return true;
  }
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() => shouldAttemptInitialRefresh());
  const accessTokenRef = useRef<string | null>(null);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setSessionHint(false);
    reportsService.clearDashboardPrefetchCache();
    notificationsService.clearUnreadCountCache();
    setUser(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const session = await authService.refresh();
      accessTokenRef.current = session.accessToken;
      setSessionHint(true);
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

    if (!shouldAttemptInitialRefresh()) {
      setIsBootstrapping(false);
      return () => {
        registerAccessTokenProvider(() => null);
        registerUnauthorizedRefreshHandler(null);
      };
    }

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
    setSessionHint(true);
    // Start fetching dashboard & unread notifications in parallel before navigation finishes mounting
    reportsService.prefetchDashboardForRoles(session.user.roles);
    notificationsService.prefetchUnreadCount();
    setUser(session.user);
    return session.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const session = await authService.register(payload);
    accessTokenRef.current = session.accessToken;
    setSessionHint(true);
    reportsService.prefetchDashboardForRoles(session.user.roles);
    notificationsService.prefetchUnreadCount();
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
