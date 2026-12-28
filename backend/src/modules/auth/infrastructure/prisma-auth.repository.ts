import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { SYSTEM_ROLES } from '../../../common/constants/permissions.constant';
import { EntityNotFoundException } from '../../../common/exceptions/domain.exception';
import { PrismaService } from '../../../database/prisma.service';
import type {
  AuthUserRecord,
  CreateRegisteredUserInput,
  PasswordResetTokenRecord,
  RefreshTokenRecord,
} from '../domain/auth-user.entity';
import type { AuthRepository } from '../domain/auth.repository';

const userWithRbacInclude = {
  userRoles: {
    select: {
      role: {
        select: {
          code: true,
          rolePermissions: {
            select: {
              permission: {
                select: {
                  code: true,
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.UserInclude;

type PrismaUserWithRbac = Prisma.UserGetPayload<{ include: typeof userWithRbacInclude }>;

function mapAuthUser(row: PrismaUserWithRbac): AuthUserRecord {
  const roles = row.userRoles.map((ur) => ur.role.code);
  const permissionSet = new Set<string>();
  for (const ur of row.userRoles) {
    for (const rp of ur.role.rolePermissions) {
      permissionSet.add(rp.permission.code);
    }
  }

  return {
    id: row.id,
    email: row.email,
    passwordHash: row.passwordHash,
    firstName: row.firstName,
    lastName: row.lastName,
    phone: row.phone,
    status: row.status,
    roles,
    permissions: Array.from(permissionSet).sort(),
  };
}

@Injectable()
export class PrismaAuthRepository implements AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string): Promise<AuthUserRecord | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: userWithRbacInclude,
    });
    if (!user || user.deletedAt !== null) {
      return null;
    }
    return mapAuthUser(user);
  }

  async findUserById(id: string): Promise<AuthUserRecord | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: userWithRbacInclude,
    });
    if (!user || user.deletedAt !== null) {
      return null;
    }
    return mapAuthUser(user);
  }

  async isSelfRegistrationEnabled(): Promise<boolean> {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key: 'self_registration_enabled' },
      select: { value: true },
    });
    if (!setting) {
      return true;
    }
    return setting.value === true;
  }

  async createClientUser(input: CreateRegisteredUserInput): Promise<AuthUserRecord> {
    try {
      const created = await this.prisma.user.create({
        data: {
          email: input.email,
          passwordHash: input.passwordHash,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone ?? null,
          status: input.status,
          userRoles: {
            create: {
              role: {
                connect: { code: SYSTEM_ROLES.CLIENT },
              },
            },
          },
        },
        include: userWithRbacInclude,
      });

      return mapAuthUser(created);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === 'P2025'
      ) {
        throw new EntityNotFoundException('System Role', SYSTEM_ROLES.CLIENT);
      }
      throw error;
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
      select: { id: true },
    });
  }

  createRefreshToken(input: {
    userId: string;
    familyId: string;
    tokenHash: string;
    expiresAt: Date;
    ipAddress?: string | null;
    userAgent?: string | null;
  }): Promise<RefreshTokenRecord> {
    return this.prisma.refreshToken.create({
      data: {
        userId: input.userId,
        familyId: input.familyId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      },
    });
  }

  findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
  }

  async rotateRefreshToken(input: {
    previousTokenId: string;
    userId: string;
    familyId: string;
    newTokenHash: string;
    expiresAt: Date;
    ipAddress?: string | null;
    userAgent?: string | null;
  }): Promise<RefreshTokenRecord> {
    return this.prisma.$transaction(async (tx) => {
      const nextToken = await tx.refreshToken.create({
        data: {
          userId: input.userId,
          familyId: input.familyId,
          tokenHash: input.newTokenHash,
          expiresAt: input.expiresAt,
          ipAddress: input.ipAddress ?? null,
          userAgent: input.userAgent ?? null,
        },
      });

      await tx.refreshToken.update({
        where: { id: input.previousTokenId },
        data: {
          revokedAt: new Date(),
          replacedByTokenId: nextToken.id,
        },
      });

      return nextToken;
    });
  }

  async revokeRefreshTokenByHash(tokenHash: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  createPasswordResetToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<PasswordResetTokenRecord> {
    return this.prisma.passwordResetToken.create({
      data: {
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
    });
  }

  findPasswordResetTokenByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null> {
    return this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });
  }

  async completePasswordReset(input: {
    tokenId: string;
    userId: string;
    newPasswordHash: string;
  }): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: input.userId },
        data: { passwordHash: input.newPasswordHash },
      });

      await tx.passwordResetToken.update({
        where: { id: input.tokenId },
        data: { usedAt: new Date() },
      });

      await tx.refreshToken.updateMany({
        where: { userId: input.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });
  }

  async updatePasswordAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });
      await tx.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });
  }
}
