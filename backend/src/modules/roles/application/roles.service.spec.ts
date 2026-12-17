import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
} from '../../../common/exceptions/domain.exception';
import type { AuditService } from '../../audit/application/audit.service';
import type { PermissionsService } from '../../permissions/application/permissions.service';
import type { RoleEntity } from '../domain/role.entity';
import type { RoleRepository } from '../domain/role.repository';
import { RolesService } from './roles.service';

describe('RolesService', () => {
  const sampleAdminRole: RoleEntity = {
    id: 'role-admin-id',
    code: 'ADMIN',
    name: 'Administrador',
    description: 'Admin role',
    isSystem: true,
    permissions: [PERMISSIONS.ROLES_READ, PERMISSIONS.ROLES_MANAGE],
    usersCount: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createDeps = (): {
    service: RolesService;
    roleRepository: jest.Mocked<RoleRepository>;
    permissionsService: jest.Mocked<PermissionsService>;
    auditService: jest.Mocked<AuditService>;
  } => {
    const roleRepository: jest.Mocked<RoleRepository> = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByCode: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      replacePermissions: jest.fn(),
    };
    const permissionsService = {
      listAll: jest.fn(),
      findByCodes: jest.fn(),
    } as unknown as jest.Mocked<PermissionsService>;
    const auditService = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;

    const service = new RolesService(roleRepository, permissionsService, auditService);
    return { service, roleRepository, permissionsService, auditService };
  };

  it('rejects duplicate role codes with ConflictDomainException', async () => {
    const { service, roleRepository } = createDeps();
    roleRepository.findByCode.mockResolvedValue(sampleAdminRole);

    await expect(
      service.create({ code: 'admin', name: 'Duplicate' }, { actorUserId: 'u1' }),
    ).rejects.toThrow(ConflictDomainException);
  });

  it('prevents deleting a system role', async () => {
    const { service, roleRepository } = createDeps();
    roleRepository.findById.mockResolvedValue(sampleAdminRole);

    await expect(service.remove(sampleAdminRole.id, { actorUserId: 'u1' })).rejects.toThrow(
      BusinessRuleViolationException,
    );
    expect(roleRepository.delete).not.toHaveBeenCalled();
  });

  it('prevents stripping roles:manage from ADMIN role', async () => {
    const { service, roleRepository } = createDeps();
    roleRepository.findById.mockResolvedValue(sampleAdminRole);

    await expect(
      service.updatePermissions(sampleAdminRole.id, [PERMISSIONS.ROLES_READ], {
        actorUserId: 'u1',
      }),
    ).rejects.toThrow(BusinessRuleViolationException);
  });

  it('records audit log after creating a custom role', async () => {
    const { service, roleRepository, auditService } = createDeps();
    const created: RoleEntity = {
      ...sampleAdminRole,
      id: 'role-custom-id',
      code: 'SALES_LEAD',
      name: 'Líder Comercial',
      isSystem: false,
      permissions: [],
      usersCount: 0,
    };
    roleRepository.findByCode.mockResolvedValue(null);
    roleRepository.create.mockResolvedValue(created);

    const result = await service.create(
      { code: 'sales_lead', name: 'Líder Comercial' },
      { actorUserId: 'admin-1' },
    );

    expect(result.code).toBe('SALES_LEAD');
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({
        actorUserId: 'admin-1',
        action: 'ROLE_CREATED',
        entityType: 'Role',
        entityId: 'role-custom-id',
      }),
    );
  });
});
