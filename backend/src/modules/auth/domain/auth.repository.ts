import type {
  AuthUserRecord,
  CreateRegisteredUserInput,
  PasswordResetTokenRecord,
  RefreshTokenRecord,
} from './auth-user.entity';

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface AuthRepository {
  findUserByEmail(email: string): Promise<AuthUserRecord | null>;
  findUserById(id: string): Promise<AuthUserRecord | null>;
  isSelfRegistrationEnabled(): Promise<boolean>;
  createClientUser(input: CreateRegisteredUserInput): Promise<AuthUserRecord>;
  updateLastLogin(userId: string): Promise<void>;

  createRefreshToken(input: {
    userId: string;
    familyId: string;
    tokenHash: string;
    expiresAt: Date;
    ipAddress?: string | null;
    userAgent?: string | null;
  }): Promise<RefreshTokenRecord>;
  findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenRecord | null>;
  rotateRefreshToken(input: {
    previousTokenId: string;
    userId: string;
    familyId: string;
    newTokenHash: string;
    expiresAt: Date;
    ipAddress?: string | null;
    userAgent?: string | null;
  }): Promise<RefreshTokenRecord>;
  revokeRefreshTokenByHash(tokenHash: string): Promise<void>;
  revokeRefreshTokenFamily(familyId: string): Promise<void>;
  revokeAllUserRefreshTokens(userId: string): Promise<void>;

  createPasswordResetToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<PasswordResetTokenRecord>;
  findPasswordResetTokenByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null>;
  completePasswordReset(input: {
    tokenId: string;
    userId: string;
    newPasswordHash: string;
  }): Promise<void>;
  updatePasswordAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void>;
}
