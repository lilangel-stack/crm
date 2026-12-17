import { CustomerStatus, CustomerType, UserStatus } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { ForbiddenResourceException } from '../../../common/exceptions/domain.exception';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { AuditService } from '../../audit/application/audit.service';
import type { NotificationsService } from '../../notifications/application/notifications.service';
import type { CustomerEntity } from '../domain/customer.entity';
import type { CustomerRepository } from '../domain/customer.repository';
import { CustomersService } from './customers.service';

describe('CustomersService', () => {
  const sampleCustomer: CustomerEntity = {
    id: 'cust-other',
    userId: 'user-client-2',
    type: CustomerType.COMPANY,
    companyName: 'Norte Logística',
    firstName: 'Valeria',
    lastName: 'Mendoza',
    email: 'cliente2@crm.local',
    phone: null,
    taxId: null,
    address: null,
    status: CustomerStatus.ACTIVE,
    source: null,
    notes: null,
    createdById: 'admin-1',
    activeAssignments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const clientActor: AuthenticatedUser = {
    id: 'user-client-1',
    email: 'cliente@crm.local',
    firstName: 'Carlos',
    lastName: 'Cliente',
    phone: null,
    status: UserStatus.ACTIVE,
    roles: ['CLIENT'],
    permissions: [PERMISSIONS.PROFILE_READ_OWN, PERMISSIONS.PROFILE_UPDATE_OWN],
  };

  const createDeps = (): {
    service: CustomersService;
    repo: jest.Mocked<CustomerRepository>;
    audit: jest.Mocked<AuditService>;
  } => {
    const repo: jest.Mocked<CustomerRepository> = {
      findEmployeeIdByUserId: jest.fn().mockResolvedValue(null),
      findUserIdByEmployeeId: jest.fn().mockResolvedValue(null),
      employeeExists: jest.fn(),
      userExists: jest.fn(),
      findPaginated: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      assignEmployee: jest.fn(),
      unassignEmployee: jest.fn(),
      updateClientProfile: jest.fn(),
    };
    const audit = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;
    const notifications = {
      send: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<NotificationsService>;

    return { service: new CustomersService(repo, audit, notifications), repo, audit };
  };

  it('rejects CLIENT from listing all customers', async () => {
    const { service } = createDeps();
    await expect(service.list(clientActor, { page: 1, limit: 10 })).rejects.toThrow(
      ForbiddenResourceException,
    );
  });

  it('audits and rejects IDOR attempt when CLIENT requests another customer by ID', async () => {
    const { service, repo, audit } = createDeps();
    repo.findById.mockResolvedValue(sampleCustomer);

    await expect(service.getById('cust-other', clientActor)).rejects.toThrow(
      ForbiddenResourceException,
    );

    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({
        actorUserId: 'user-client-1',
        action: 'UNAUTHORIZED_CUSTOMER_ACCESS_ATTEMPT',
        entityId: 'cust-other',
      }),
    );
  });
});
