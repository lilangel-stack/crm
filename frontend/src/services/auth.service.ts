import type {
  AuthSessionResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
} from '../types/auth.types';
import { apiRequest } from './http-client';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSessionResponse> {
    const res = await apiRequest<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuthRetry: true,
    });
    return res.data;
  },

  async register(payload: RegisterPayload): Promise<AuthSessionResponse> {
    const res = await apiRequest<AuthSessionResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuthRetry: true,
    });
    return res.data;
  },

  async refresh(): Promise<AuthSessionResponse> {
    const res = await apiRequest<AuthSessionResponse>('/auth/refresh', {
      method: 'POST',
      skipAuthRetry: true,
    });
    return res.data;
  },

  async logout(): Promise<void> {
    await apiRequest<{ loggedOut: boolean }>('/auth/logout', {
      method: 'POST',
      skipAuthRetry: true,
    });
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiRequest<AuthUser>('/auth/me');
    return res.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuthRetry: true,
    });
    return res.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    const res = await apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: payload,
      skipAuthRetry: true,
    });
    return res.data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const res = await apiRequest<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },
};
