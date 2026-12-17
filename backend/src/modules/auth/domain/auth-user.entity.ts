import type { UserStatus } from '@prisma/client';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';

export interface AuthUserRecord extends AuthenticatedUser {
  passwordHash: string;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
}

export interface PasswordResetTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface AuthRequestMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuthSessionResult {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUser;
}

export interface CreateRegisteredUserInput {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  status: UserStatus;
}
