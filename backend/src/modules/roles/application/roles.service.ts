import { Inject, Injectable } from '@nestjs/common';
import { PERMISSIONS, SYSTEM_ROLES } from '../../../common/constants/permissions.constant';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exception';
import { AuditService } from '../../audit/application/audit.service';
import { PermissionsService } from '../../permissions/application/permissions.service';
import type { CreateRoleInput, RoleEntity, UpdateRoleInput } from '../domain/role.entity';
import { ROLE_REPOSITORY, type RoleRepository } from '../domain/role.repository';

export interface RoleActionMeta {
  actorUserId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class RolesService {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: RoleRepository,
    private readonly permissionsService: PermissionsService,
    private readonly auditService: AuditService,
  ) {}

  listAll(): Promise<RoleEntity[]> {
    return this.roleRepository.findAll();
  }

  async getById(id: string): Promise<RoleEntity> {
    const role = await this.roleRepository.findById(id);
    if (!role) {
      throw new EntityNotFoundException('Role', id);
    }
    return role;
  }

  async create(input: CreateRoleInput, meta: RoleActionMeta): Promise<RoleEntity> {
    const normalizedCode = input.code.trim().toUpperCase();
    const existing = await this.roleRepository.findByCode(normalizedCode);
    if (existing) {
      throw new ConflictDomainException(`Role with code '${normalizedCode}' already exists.`);
    }

    const created = await this.roleRepository.create({
      code: normalizedCode,
      name: input.name.trim(),
      description: input.description?.trim() ?? null,
    });

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'ROLE_CREATED',
      entityType: 'Role',
      entityId: created.id,
      newData: { code: created.code, name: created.name, description: created.description },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return created;
  }

  async update(id: string, input: UpdateRoleInput, meta: RoleActionMeta): Promise<RoleEntity> {
    const existing = await this.getById(id);
    const updated = await this.roleRepository.update(id, {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined
        ? { description: input.description?.trim() ?? null }
        : {}),
    });

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'ROLE_UPDATED',
      entityType: 'Role',
      entityId: updated.id,
      previousData: { name: existing.name, description: existing.description },
      newData: { name: updated.name, description: updated.description },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }

  async remove(id: string, meta: RoleActionMeta): Promise<void> {
    const existing = await this.getById(id);
    if (existing.isSystem) {
      throw new BusinessRuleViolationException('System roles cannot be deleted.');
    }
    if (existing.usersCount > 0) {
      throw new BusinessRuleViolationException(
        'Cannot delete a role that is currently assigned to users.',
      );
    }

    await this.roleRepository.delete(id);

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'ROLE_DELETED',
      entityType: 'Role',
      entityId: existing.id,
      previousData: { code: existing.code, name: existing.name },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }

  async updatePermissions(
    roleId: string,
    permissionCodes: string[],
    meta: RoleActionMeta,
  ): Promise<RoleEntity> {
    const existing = await this.getById(roleId);
    const uniqueCodes = Array.from(new Set(permissionCodes));

    if (
      existing.code === SYSTEM_ROLES.ADMIN &&
      (!uniqueCodes.includes(PERMISSIONS.ROLES_MANAGE) ||
        !uniqueCodes.includes(PERMISSIONS.ROLES_READ))
    ) {
      throw new BusinessRuleViolationException(
        'The ADMIN system role must retain roles:read and roles:manage permissions.',
      );
    }

    const matchedPermissions = await this.permissionsService.findByCodes(uniqueCodes);
    if (matchedPermissions.length !== uniqueCodes.length) {
      const foundSet = new Set(matchedPermissions.map((p) => p.code));
      const unknownCodes = uniqueCodes.filter((code) => !foundSet.has(code));
      throw new BusinessRuleViolationException('One or more permission codes do not exist.', {
        unknownCodes,
      });
    }

    const updated = await this.roleRepository.replacePermissions(
      roleId,
      matchedPermissions.map((p) => p.id),
    );

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'ROLE_PERMISSIONS_UPDATED',
      entityType: 'Role',
      entityId: updated.id,
      previousData: { permissions: existing.permissions },
      newData: { permissions: updated.permissions },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }
}
