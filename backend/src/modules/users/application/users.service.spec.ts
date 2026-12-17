import { UserStatus } from '@prisma/client';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
} from '../../../common/exceptions/domain.exception';
import type { AuditService } from '../../audit/application/audit.service';
import type { PasswordHasherPort } from '../../auth/domain/password-hasher.port';
import type { UserEntity } from '../domain/user.entity';
import type { UserRepository } from '../domain/user.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const sampleAdmin: UserEntity = {
    id: 'admin-1',
    email: 'admin@crm.local',
    firstName: 'Admin',
    lastName: 'Sistema',
    phone: null,
    status: UserStatus.ACTIVE,
    roles: ['ADMIN'],
    hasEmployeeProfile: false,
    lastLoginAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createDeps = (): {
    service: UsersService;
    repo: jest.Mocked<UserRepository>;
    hasher: jest.Mocked<PasswordHasherPort>;
    audit: jest.Mocked<AuditService>;
  } => {
    const repo: jest.Mocked<UserRepository> = {
      findPaginated: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findRolesByCodes: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
    };
    const hasher: jest.Mocked<PasswordHasherPort> = {
      hash: jest.fn().mockResolvedValue('argon2_hash'),
      verify: jest.fn(),
    };
    const audit = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;

    return { service: new UsersService(repo, hasher, audit), repo, hasher, audit };
  };

  it('rejects duplicate email on create', async () => {
    const { service, repo } = createDeps();
    repo.findByEmail.mockResolvedValue(sampleAdmin);

    await expect(
      service.create(
        {
          email: 'admin@crm.local',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
          roleCodes: ['CLIENT'],
        },
        { actorUserId: 'admin-1' },
      ),
    ).rejects.toThrow(ConflictDomainException);
  });

  it('prevents administrator from deactivating or deleting their own account', async () => {
    const { service, repo } = createDeps();
    repo.findById.mockResolvedValue(sampleAdmin);

    await expect(
      service.update('admin-1', { status: UserStatus.SUSPENDED }, { actorUserId: 'admin-1' }),
    ).rejects.toThrow(BusinessRuleViolationException);

    await expect(service.softDelete('admin-1', { actorUserId: 'admin-1' })).rejects.toThrow(
      BusinessRuleViolationException,
    );
  });

  it('revokes sessions when updating user status to SUSPENDED and records audit log', async () => {
    const { service, repo, audit } = createDeps();
    const targetUser: UserEntity = { ...sampleAdmin, id: 'user-2', roles: ['CLIENT'] };
    repo.findById.mockResolvedValue(targetUser);
    repo.update.mockResolvedValue({ ...targetUser, status: UserStatus.SUSPENDED });

    await service.update('user-2', { status: UserStatus.SUSPENDED }, { actorUserId: 'admin-1' });

    expect(repo.update).toHaveBeenCalledWith(
      'user-2',
      expect.objectContaining({ status: UserStatus.SUSPENDED, revokeSessions: true }),
    );
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'USER_UPDATED', entityId: 'user-2' }),
    );
  });
});
