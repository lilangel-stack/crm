import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import {
  ForbiddenResourceException,
  UnauthorizedDomainException,
} from '../../../common/exceptions/domain.exception';
import type { EnvConfig } from '../../../config/env.schema';
import type { AuditService } from '../../audit/application/audit.service';
import type { AuthUserRecord } from '../domain/auth-user.entity';
import type { AuthRepository } from '../domain/auth.repository';
import type { EmailSenderPort } from '../domain/email-sender.port';
import type { PasswordHasherPort } from '../domain/password-hasher.port';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const activeUser: AuthUserRecord = {
    id: 'user-1',
    email: 'admin@crm.local',
    passwordHash: 'hashed_pw',
    firstName: 'Admin',
    lastName: 'Sistema',
    phone: null,
    status: UserStatus.ACTIVE,
    roles: ['ADMIN'],
    permissions: ['roles:read', 'roles:manage'],
  };

  const createDeps = (): {
    service: AuthService;
    authRepository: jest.Mocked<AuthRepository>;
    passwordHasher: jest.Mocked<PasswordHasherPort>;
    emailSender: jest.Mocked<EmailSenderPort>;
    auditService: jest.Mocked<AuditService>;
  } => {
    const authRepository: jest.Mocked<AuthRepository> = {
      findUserByEmail: jest.fn(),
      findUserById: jest.fn(),
      isSelfRegistrationEnabled: jest.fn(),
      createClientUser: jest.fn(),
      updateLastLogin: jest.fn().mockResolvedValue(undefined),
      createRefreshToken: jest.fn(),
      findRefreshTokenByHash: jest.fn(),
      rotateRefreshToken: jest.fn(),
      revokeRefreshTokenByHash: jest.fn().mockResolvedValue(undefined),
      revokeRefreshTokenFamily: jest.fn().mockResolvedValue(undefined),
      revokeAllUserRefreshTokens: jest.fn().mockResolvedValue(undefined),
      createPasswordResetToken: jest.fn(),
      findPasswordResetTokenByHash: jest.fn(),
      completePasswordReset: jest.fn().mockResolvedValue(undefined),
      updatePasswordAndRevokeSessions: jest.fn().mockResolvedValue(undefined),
    };
    const passwordHasher: jest.Mocked<PasswordHasherPort> = {
      hash: jest.fn().mockResolvedValue('new_argon2_hash'),
      verify: jest.fn(),
    };
    const emailSender: jest.Mocked<EmailSenderPort> = {
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };
    const jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
    } as unknown as jest.Mocked<JwtService>;
    const configService = {
      get: jest.fn((key: keyof EnvConfig) => {
        const map: Partial<EnvConfig> = {
          JWT_ACCESS_SECRET: 'test_secret_key_with_more_than_32_characters_long',
          JWT_ACCESS_TTL: '15m',
          JWT_REFRESH_TTL_DAYS: 7,
          FRONTEND_URL: 'http://localhost:5173',
        };
        return map[key];
      }),
    } as unknown as ConfigService<EnvConfig, true>;
    const auditService = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;

    const service = new AuthService(
      authRepository,
      passwordHasher,
      emailSender,
      jwtService,
      configService,
      auditService,
    );

    return { service, authRepository, passwordHasher, emailSender, auditService };
  };

  it('authenticates active user and records LOGIN_SUCCESS audit log', async () => {
    const { service, authRepository, passwordHasher, auditService } = createDeps();
    authRepository.findUserByEmail.mockResolvedValue(activeUser);
    passwordHasher.verify.mockResolvedValue(true);

    const session = await service.login(
      { email: 'admin@crm.local', password: 'Password123!' },
      { ipAddress: '127.0.0.1' },
    );

    expect(session.accessToken).toBe('signed.jwt.token');
    expect(session.refreshToken.length).toBeGreaterThan(32);
    expect(session.user.email).toBe('admin@crm.local');
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'LOGIN_SUCCESS', actorUserId: 'user-1' }),
    );
  });

  it('rejects invalid password with UnauthorizedDomainException and logs LOGIN_FAILED', async () => {
    const { service, authRepository, passwordHasher, auditService } = createDeps();
    authRepository.findUserByEmail.mockResolvedValue(activeUser);
    passwordHasher.verify.mockResolvedValue(false);

    await expect(
      service.login({ email: 'admin@crm.local', password: 'WrongPassword!' }, {}),
    ).rejects.toThrow(UnauthorizedDomainException);

    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'LOGIN_FAILED' }),
    );
  });

  it('revokes entire token family and audits when a revoked refresh token is reused', async () => {
    const { service, authRepository, auditService } = createDeps();
    authRepository.findRefreshTokenByHash.mockResolvedValue({
      id: 'tok-1',
      userId: 'user-1',
      familyId: 'fam-xyz',
      tokenHash: 'hash',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(Date.now() - 10_000),
      replacedByTokenId: 'tok-2',
    });

    await expect(service.refresh('reused-raw-token', {})).rejects.toThrow(
      UnauthorizedDomainException,
    );

    expect(authRepository.revokeRefreshTokenFamily).toHaveBeenCalledWith('fam-xyz');
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'REFRESH_TOKEN_REUSE_DETECTED' }),
    );
  });

  it('blocks public self-registration when disabled in system settings', async () => {
    const { service, authRepository } = createDeps();
    authRepository.isSelfRegistrationEnabled.mockResolvedValue(false);

    await expect(
      service.register(
        {
          firstName: 'Ana',
          lastName: 'Lopez',
          email: 'ana@example.com',
          password: 'Password123!',
        },
        {},
      ),
    ).rejects.toThrow(ForbiddenResourceException);
  });
});
