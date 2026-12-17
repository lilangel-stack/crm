import { Inject, Injectable } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { SYSTEM_ROLES } from '../../../common/constants/permissions.constant';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import { AuditService } from '../../audit/application/audit.service';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from '../../auth/domain/password-hasher.port';
import type { ListUsersFilter, UserEntity } from '../domain/user.entity';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.repository';

export interface UserActionMeta {
  actorUserId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    private readonly auditService: AuditService,
  ) {}

  async list(filter: ListUsersFilter): Promise<ApiSuccessResponse<UserEntity[], PaginationMeta>> {
    const { items, total } = await this.userRepository.findPaginated(filter);
    return createPaginatedResponse(items, total, filter.page, filter.limit);
  }

  async getById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new EntityNotFoundException('User', id);
    }
    return user;
  }

  async create(
    input: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phone?: string;
      status?: UserStatus;
      roleCodes: string[];
    },
    meta: UserActionMeta,
  ): Promise<UserEntity> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await this.userRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictDomainException('A user with this email already exists.');
    }

    const normalizedRoleCodes = Array.from(
      new Set(input.roleCodes.map((code) => code.trim().toUpperCase())),
    );
    if (normalizedRoleCodes.length === 0) {
      throw new BusinessRuleViolationException('At least one role must be assigned to the user.');
    }

    const matchedRoles = await this.userRepository.findRolesByCodes(normalizedRoleCodes);
    if (matchedRoles.length !== normalizedRoleCodes.length) {
      const found = new Set(matchedRoles.map((r) => r.code));
      const unknownCodes = normalizedRoleCodes.filter((c) => !found.has(c));
      throw new BusinessRuleViolationException('One or more role codes do not exist.', {
        unknownCodes,
      });
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const created = await this.userRepository.create({
      email: normalizedEmail,
      passwordHash,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone: input.phone?.trim() || null,
      status: input.status ?? UserStatus.ACTIVE,
      roleIds: matchedRoles.map((r) => r.id),
      assignedById: meta.actorUserId,
    });

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: created.id,
      newData: {
        email: created.email,
        status: created.status,
        roles: created.roles,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return created;
  }

  async updateOwnProfile(
    userId: string,
    input: { firstName?: string; lastName?: string; phone?: string },
  ): Promise<UserEntity> {
    await this.getById(userId);
    return this.userRepository.update(userId, {
      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
    });
  }

  async update(
    id: string,
    input: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      status?: UserStatus;
      roleCodes?: string[];
    },
    meta: UserActionMeta,
  ): Promise<UserEntity> {
    const existing = await this.getById(id);

    if (id === meta.actorUserId && input.status && input.status !== UserStatus.ACTIVE) {
      throw new BusinessRuleViolationException(
        'Administrators cannot deactivate their own account.',
      );
    }

    let roleIds: string[] | undefined;
    if (input.roleCodes !== undefined) {
      const normalizedRoleCodes = Array.from(
        new Set(input.roleCodes.map((code) => code.trim().toUpperCase())),
      );
      if (normalizedRoleCodes.length === 0) {
        throw new BusinessRuleViolationException('User must have at least one assigned role.');
      }
      if (id === meta.actorUserId && !normalizedRoleCodes.includes(SYSTEM_ROLES.ADMIN)) {
        throw new BusinessRuleViolationException(
          'Administrators cannot remove their own ADMIN role.',
        );
      }

      const matchedRoles = await this.userRepository.findRolesByCodes(normalizedRoleCodes);
      if (matchedRoles.length !== normalizedRoleCodes.length) {
        const found = new Set(matchedRoles.map((r) => r.code));
        const unknownCodes = normalizedRoleCodes.filter((c) => !found.has(c));
        throw new BusinessRuleViolationException('One or more role codes do not exist.', {
          unknownCodes,
        });
      }
      roleIds = matchedRoles.map((r) => r.id);
    }

    const shouldRevokeSessions =
      (input.status !== undefined && input.status !== UserStatus.ACTIVE) || roleIds !== undefined;

    const updated = await this.userRepository.update(id, {
      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(roleIds !== undefined ? { roleIds, assignedById: meta.actorUserId } : {}),
      revokeSessions: shouldRevokeSessions,
    });

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: updated.id,
      previousData: {
        firstName: existing.firstName,
        lastName: existing.lastName,
        status: existing.status,
        roles: existing.roles,
      },
      newData: {
        firstName: updated.firstName,
        lastName: updated.lastName,
        status: updated.status,
        roles: updated.roles,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }

  async softDelete(id: string, meta: UserActionMeta): Promise<void> {
    if (id === meta.actorUserId) {
      throw new BusinessRuleViolationException('Administrators cannot delete their own account.');
    }

    const existing = await this.getById(id);
    await this.userRepository.softDelete(id);

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'USER_DELETED',
      entityType: 'User',
      entityId: existing.id,
      previousData: {
        email: existing.email,
        status: existing.status,
        roles: existing.roles,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }
}
