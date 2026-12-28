import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  ForbiddenResourceException,
  UnauthorizedDomainException,
} from '../../../common/exceptions/domain.exception';
import type {
  AuthenticatedUser,
  JwtAccessPayload,
} from '../../../common/types/authenticated-user.type';
import type { EnvConfig } from '../../../config/env.schema';
import { AuditService } from '../../audit/application/audit.service';
import type {
  AuthRequestMeta,
  AuthSessionResult,
  AuthUserRecord,
} from '../domain/auth-user.entity';
import { AUTH_REPOSITORY, type AuthRepository } from '../domain/auth.repository';
import { EMAIL_SENDER_PORT, type EmailSenderPort } from '../domain/email-sender.port';
import { PASSWORD_HASHER_PORT, type PasswordHasherPort } from '../domain/password-hasher.port';

const PASSWORD_RESET_TTL_MINUTES = 30;

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function generateOpaqueToken(): string {
  return randomBytes(48).toString('hex');
}

function parseDurationToSeconds(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration.trim());
  if (!match) {
    return 900;
  }
  const amount = Number(match[1]);
  const unit = match[2];
  switch (unit) {
    case 's':
      return amount;
    case 'm':
      return amount * 60;
    case 'h':
      return amount * 3600;
    case 'd':
      return amount * 86400;
    default:
      return 900;
  }
}

function toAuthenticatedUser(record: AuthUserRecord): AuthenticatedUser {
  return {
    id: record.id,
    email: record.email,
    firstName: record.firstName,
    lastName: record.lastName,
    phone: record.phone,
    status: record.status,
    roles: record.roles,
    permissions: record.permissions,
  };
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: AuthRepository,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(EMAIL_SENDER_PORT)
    private readonly emailSender: EmailSenderPort,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvConfig, true>,
    private readonly auditService: AuditService,
  ) {}

  async login(
    input: { email: string; password: string },
    meta: AuthRequestMeta,
  ): Promise<AuthSessionResult> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const userRecord = await this.authRepository.findUserByEmail(normalizedEmail);

    if (!userRecord) {
      await this.auditService.record({
        action: 'LOGIN_FAILED',
        entityType: 'Auth',
        newData: { email: normalizedEmail, reason: 'invalid_credentials' },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      throw new UnauthorizedDomainException('Invalid email or password.');
    }

    const passwordValid = await this.passwordHasher.verify(userRecord.passwordHash, input.password);

    if (!passwordValid) {
      await this.auditService.record({
        actorUserId: userRecord.id,
        action: 'LOGIN_FAILED',
        entityType: 'Auth',
        entityId: userRecord.id,
        newData: { reason: 'invalid_credentials' },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      throw new UnauthorizedDomainException('Invalid email or password.');
    }

    if (userRecord.status !== UserStatus.ACTIVE) {
      await this.auditService.record({
        actorUserId: userRecord.id,
        action: 'LOGIN_FAILED',
        entityType: 'Auth',
        entityId: userRecord.id,
        newData: { reason: 'account_inactive', status: userRecord.status },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      throw new ForbiddenResourceException('Your account is inactive or suspended.');
    }

    const refreshToken = generateOpaqueToken();
    const familyId = randomUUID();

    const [, , accessToken] = await Promise.all([
      this.authRepository.updateLastLogin(userRecord.id),
      this.authRepository.createRefreshToken({
        userId: userRecord.id,
        familyId,
        tokenHash: sha256(refreshToken),
        expiresAt: this.computeRefreshExpiry(),
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      }),
      this.signAccessToken(userRecord),
      this.auditService.record({
        actorUserId: userRecord.id,
        action: 'LOGIN_SUCCESS',
        entityType: 'Auth',
        entityId: userRecord.id,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      user: toAuthenticatedUser(userRecord),
    };
  }

  async register(
    input: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phone?: string;
    },
    meta: AuthRequestMeta,
  ): Promise<AuthSessionResult> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const [registrationEnabled, existing] = await Promise.all([
      this.authRepository.isSelfRegistrationEnabled(),
      this.authRepository.findUserByEmail(normalizedEmail),
    ]);

    if (!registrationEnabled) {
      throw new ForbiddenResourceException(
        'Public self-registration is currently disabled by administrator settings.',
      );
    }

    if (existing) {
      throw new ConflictDomainException('An account with this email already exists.');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const createdUser = await this.authRepository.createClientUser({
      email: normalizedEmail,
      passwordHash,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone: input.phone?.trim() ?? null,
      status: UserStatus.ACTIVE,
    });

    const refreshToken = generateOpaqueToken();
    const [, accessToken] = await Promise.all([
      this.authRepository.createRefreshToken({
        userId: createdUser.id,
        familyId: randomUUID(),
        tokenHash: sha256(refreshToken),
        expiresAt: this.computeRefreshExpiry(),
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      }),
      this.signAccessToken(createdUser),
      this.auditService.record({
        actorUserId: createdUser.id,
        action: 'USER_REGISTERED',
        entityType: 'User',
        entityId: createdUser.id,
        newData: { email: createdUser.email, roles: createdUser.roles },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      user: toAuthenticatedUser(createdUser),
    };
  }

  async refresh(
    rawRefreshToken: string | undefined,
    meta: AuthRequestMeta,
  ): Promise<AuthSessionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedDomainException('Refresh token is missing.');
    }

    const tokenHash = sha256(rawRefreshToken);
    const storedToken = await this.authRepository.findRefreshTokenByHash(tokenHash);

    if (!storedToken) {
      throw new UnauthorizedDomainException('Refresh token is invalid.');
    }

    if (storedToken.revokedAt !== null) {
      // Reuse detection: revoke the entire token family immediately.
      await this.authRepository.revokeRefreshTokenFamily(storedToken.familyId);
      await this.auditService.record({
        actorUserId: storedToken.userId,
        action: 'REFRESH_TOKEN_REUSE_DETECTED',
        entityType: 'Auth',
        entityId: storedToken.userId,
        newData: { familyId: storedToken.familyId },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      throw new UnauthorizedDomainException('Session has been revoked due to token reuse.');
    }

    if (storedToken.expiresAt.getTime() <= Date.now()) {
      await this.authRepository.revokeRefreshTokenByHash(tokenHash);
      throw new UnauthorizedDomainException('Refresh token has expired.');
    }

    const userRecord = await this.authRepository.findUserById(storedToken.userId);
    if (!userRecord || userRecord.status !== UserStatus.ACTIVE) {
      await this.authRepository.revokeRefreshTokenFamily(storedToken.familyId);
      throw new UnauthorizedDomainException('User account is inactive or no longer valid.');
    }

    const nextRefreshToken = generateOpaqueToken();
    const [, accessToken] = await Promise.all([
      this.authRepository.rotateRefreshToken({
        previousTokenId: storedToken.id,
        userId: userRecord.id,
        familyId: storedToken.familyId,
        newTokenHash: sha256(nextRefreshToken),
        expiresAt: this.computeRefreshExpiry(),
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      }),
      this.signAccessToken(userRecord),
    ]);

    return {
      accessToken,
      refreshToken: nextRefreshToken,
      user: toAuthenticatedUser(userRecord),
    };
  }

  async logout(
    rawRefreshToken: string | undefined,
    actorUserId: string | null,
    meta: AuthRequestMeta,
  ): Promise<void> {
    if (rawRefreshToken) {
      await this.authRepository.revokeRefreshTokenByHash(sha256(rawRefreshToken));
    }

    if (actorUserId) {
      await this.auditService.record({
        actorUserId,
        action: 'LOGOUT',
        entityType: 'Auth',
        entityId: actorUserId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
    }
  }

  async forgotPassword(email: string, meta: AuthRequestMeta): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.authRepository.findUserByEmail(normalizedEmail);

    if (user && user.status === UserStatus.ACTIVE) {
      const rawResetToken = generateOpaqueToken();
      const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MINUTES * 60 * 1000);

      await this.authRepository.createPasswordResetToken({
        userId: user.id,
        tokenHash: sha256(rawResetToken),
        expiresAt,
      });

      const frontendUrl = this.configService
        .get('FRONTEND_URL', { infer: true })
        .replace(/\/+$/, '');
      const resetUrl = `${frontendUrl}/reset-password?token=${rawResetToken}`;

      await this.emailSender.sendPasswordResetEmail({
        to: user.email,
        firstName: user.firstName,
        resetUrl,
        expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
      });

      await this.auditService.record({
        actorUserId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        entityType: 'Auth',
        entityId: user.id,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
    }

    return {
      message:
        'Si existe una cuenta activa asociada al correo proporcionado, recibirás instrucciones para restablecer tu contraseña.',
    };
  }

  async resetPassword(
    input: { token: string; newPassword: string },
    meta: AuthRequestMeta,
  ): Promise<{ message: string }> {
    const tokenHash = sha256(input.token.trim());
    const resetRecord = await this.authRepository.findPasswordResetTokenByHash(tokenHash);

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expiresAt.getTime() <= Date.now()
    ) {
      throw new BusinessRuleViolationException(
        'The password reset token is invalid or has expired.',
      );
    }

    const newPasswordHash = await this.passwordHasher.hash(input.newPassword);
    await this.authRepository.completePasswordReset({
      tokenId: resetRecord.id,
      userId: resetRecord.userId,
      newPasswordHash,
    });

    await this.auditService.record({
      actorUserId: resetRecord.userId,
      action: 'PASSWORD_RESET_COMPLETED',
      entityType: 'Auth',
      entityId: resetRecord.userId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return {
      message: 'Tu contraseña ha sido actualizada correctamente. Inicia sesión con tu nueva clave.',
    };
  }

  async changePassword(
    userId: string,
    input: { currentPassword: string; newPassword: string },
    meta: AuthRequestMeta,
  ): Promise<{ message: string }> {
    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new UnauthorizedDomainException('User account not found.');
    }

    const currentValid = await this.passwordHasher.verify(user.passwordHash, input.currentPassword);
    if (!currentValid) {
      throw new BusinessRuleViolationException('La contraseña actual es incorrecta.');
    }

    const newHash = await this.passwordHasher.hash(input.newPassword);
    await this.authRepository.updatePasswordAndRevokeSessions(userId, newHash);

    await this.auditService.record({
      actorUserId: userId,
      action: 'PASSWORD_CHANGED',
      entityType: 'Auth',
      entityId: userId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return {
      message: 'Contraseña actualizada correctamente. Tus otras sesiones han sido cerradas.',
    };
  }

  private signAccessToken(user: AuthUserRecord): Promise<string> {
    const payload: JwtAccessPayload = {
      sub: user.id,
      email: user.email,
      type: 'access',
    };

    const accessTtl = this.configService.get('JWT_ACCESS_TTL', { infer: true });
    return this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET', { infer: true }),
      expiresIn: parseDurationToSeconds(accessTtl),
    });
  }

  private computeRefreshExpiry(): Date {
    const days = this.configService.get('JWT_REFRESH_TTL_DAYS', { infer: true });
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }
}
