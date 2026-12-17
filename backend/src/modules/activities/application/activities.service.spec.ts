import { ActivityType, UserStatus } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { ForbiddenResourceException } from '../../../common/exceptions/domain.exception';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { ActivityRepository } from '../domain/activity.repository';
import { ActivitiesService } from './activities.service';

describe('ActivitiesService', () => {
  const clientActor: AuthenticatedUser = {
    id: 'user-client-1',
    email: 'cliente@crm.local',
    firstName: 'Carlos',
    lastName: 'Cliente',
    phone: null,
    status: UserStatus.ACTIVE,
    roles: ['CLIENT'],
    permissions: [PERMISSIONS.ACTIVITIES_READ, PERMISSIONS.PROFILE_READ_OWN],
  };

  const createDeps = (): {
    service: ActivitiesService;
    repo: jest.Mocked<ActivityRepository>;
  } => {
    const repo: jest.Mocked<ActivityRepository> = {
      findEmployeeIdByUserId: jest.fn(),
      findCustomerIdByUserId: jest.fn(),
      isCustomerAssignedToEmployee: jest.fn(),
      customerExists: jest.fn(),
      opportunityExists: jest.fn(),
      findPaginated: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      create: jest.fn(),
    };
    return { service: new ActivitiesService(repo), repo };
  };

  it('enforces onlyClientVisible=true and own customerId when CLIENT lists activities', async () => {
    const { service, repo } = createDeps();
    repo.findCustomerIdByUserId.mockResolvedValue('cust-own');

    await service.list(clientActor, { page: 1, limit: 10 });

    expect(repo.findPaginated).toHaveBeenCalledWith(
      expect.objectContaining({
        clientPortalCustomerId: 'cust-own',
        onlyClientVisible: true,
      }),
    );
  });

  it('rejects CLIENT trying to filter activities by another customerId (anti-IDOR)', async () => {
    const { service, repo } = createDeps();
    repo.findCustomerIdByUserId.mockResolvedValue('cust-own');

    await expect(
      service.list(clientActor, { page: 1, limit: 10, customerId: 'cust-other' }),
    ).rejects.toThrow(ForbiddenResourceException);
  });

  it('rejects EMPLOYEE creating activity for an unassigned customer', async () => {
    const { service, repo } = createDeps();
    const employeeActor: AuthenticatedUser = {
      ...clientActor,
      id: 'user-emp-1',
      roles: ['EMPLOYEE'],
      permissions: [PERMISSIONS.CUSTOMERS_READ_ASSIGNED, PERMISSIONS.ACTIVITIES_CREATE],
    };
    repo.customerExists.mockResolvedValue(true);
    repo.findEmployeeIdByUserId.mockResolvedValue('emp-1');
    repo.isCustomerAssignedToEmployee.mockResolvedValue(false);

    await expect(
      service.create(
        { type: ActivityType.CALL, subject: 'Llamada', customerId: 'cust-unassigned' },
        employeeActor,
      ),
    ).rejects.toThrow(ForbiddenResourceException);
  });
});
