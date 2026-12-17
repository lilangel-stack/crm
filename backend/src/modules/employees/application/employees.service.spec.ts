import { EmployeeStatus, UserStatus } from '@prisma/client';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
} from '../../../common/exceptions/domain.exception';
import type { AuditService } from '../../audit/application/audit.service';
import type { PasswordHasherPort } from '../../auth/domain/password-hasher.port';
import type { EmployeeEntity } from '../domain/employee.entity';
import type { EmployeeRepository } from '../domain/employee.repository';
import { EmployeesService } from './employees.service';

describe('EmployeesService', () => {
  const sampleEmployee: EmployeeEntity = {
    id: 'emp-1',
    userId: 'user-emp-1',
    employeeCode: 'EMP-001',
    department: 'Ventas',
    jobTitle: 'Ejecutivo',
    hireDate: null,
    status: EmployeeStatus.ACTIVE,
    user: {
      id: 'user-emp-1',
      email: 'empleado@crm.local',
      firstName: 'Sofía',
      lastName: 'Comercial',
      phone: null,
      status: UserStatus.ACTIVE,
      roles: ['EMPLOYEE'],
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createDeps = (): {
    service: EmployeesService;
    repo: jest.Mocked<EmployeeRepository>;
    hasher: jest.Mocked<PasswordHasherPort>;
    audit: jest.Mocked<AuditService>;
  } => {
    const repo: jest.Mocked<EmployeeRepository> = {
      findPaginated: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByEmployeeCode: jest.fn(),
      userExistsByEmail: jest.fn(),
      userExistsById: jest.fn(),
      createWithNewUser: jest.fn(),
      createForExistingUser: jest.fn(),
      update: jest.fn(),
    };
    const hasher: jest.Mocked<PasswordHasherPort> = {
      hash: jest.fn().mockResolvedValue('argon2_hash'),
      verify: jest.fn(),
    };
    const audit = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;

    return { service: new EmployeesService(repo, hasher, audit), repo, hasher, audit };
  };

  it('rejects duplicate employeeCode with ConflictDomainException', async () => {
    const { service, repo } = createDeps();
    repo.findByEmployeeCode.mockResolvedValue(sampleEmployee);

    await expect(
      service.create({ employeeCode: 'emp-001' }, { actorUserId: 'admin-1' }),
    ).rejects.toThrow(ConflictDomainException);
  });

  it('requires user account fields when existingUserId is not provided', async () => {
    const { service, repo } = createDeps();
    repo.findByEmployeeCode.mockResolvedValue(null);

    await expect(
      service.create({ employeeCode: 'EMP-009' }, { actorUserId: 'admin-1' }),
    ).rejects.toThrow(BusinessRuleViolationException);
  });

  it('creates employee with new user and records EMPLOYEE_CREATED audit entry', async () => {
    const { service, repo, audit } = createDeps();
    repo.findByEmployeeCode.mockResolvedValue(null);
    repo.userExistsByEmail.mockResolvedValue(false);
    repo.createWithNewUser.mockResolvedValue({ ...sampleEmployee, employeeCode: 'EMP-002' });

    const created = await service.create(
      {
        employeeCode: 'emp-002',
        email: 'nuevo.emp@crm.local',
        password: 'Password123!',
        firstName: 'Pedro',
        lastName: 'Ventas',
        department: 'Ventas',
      },
      { actorUserId: 'admin-1' },
    );

    expect(created.employeeCode).toBe('EMP-002');
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'EMPLOYEE_CREATED', actorUserId: 'admin-1' }),
    );
  });
});
