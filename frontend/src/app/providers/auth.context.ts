import { createContext } from 'react';
import type { AuthUser, LoginPayload, RegisterPayload } from '../../types/auth.types';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function getDefaultRouteForRoles(roles: string[]): string {
  if (roles.includes('ADMIN')) {
    return '/admin';
  }
  if (roles.includes('EMPLOYEE')) {
    return '/employee';
  }
  return '/client';
}
