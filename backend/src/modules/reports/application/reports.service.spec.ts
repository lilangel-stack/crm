import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { ReportsRepository } from '../domain/reports.repository';
import type { ReportsOverviewData } from '../domain/reports.types';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;
  let repository: jest.Mocked<ReportsRepository>;

  const sampleOverview: ReportsOverviewData = {
    scope: 'global',
    totalCustomers: 3,
    totalOpportunities: 2,
    openPipelineAmount: 25000,
    wonAmount: 10000,
    conversionRatePercent: 50,
    opportunitiesByStage: [],
    customersByStatus: [],
    tasksByStatus: [],
  };

  beforeEach(() => {
    repository = {
      findEmployeeIdByUserId: jest.fn(),
      getAdminDashboard: jest.fn(),
      getEmployeeDashboard: jest.fn(),
      getClientDashboard: jest.fn(),
      getReportsOverview: jest.fn(),
    };
    service = new ReportsService(repository);
  });

  it('uses global scope (null employeeId) when actor has customers:read_all', async () => {
    const adminActor: AuthenticatedUser = {
      id: 'admin-1',
      email: 'admin@crm.local',
      firstName: 'Admin',
      lastName: 'CRM',
      phone: null,
      status: 'ACTIVE',
      roles: ['ADMIN'],
      permissions: [PERMISSIONS.REPORTS_READ, PERMISSIONS.CUSTOMERS_READ_ALL],
    };
    repository.getReportsOverview.mockResolvedValue(sampleOverview);

    const res = await service.getReportsOverview(adminActor);

    expect(repository.findEmployeeIdByUserId).not.toHaveBeenCalled();
    expect(repository.getReportsOverview).toHaveBeenCalledWith(null);
    expect(res.scope).toBe('global');
  });

  it('resolves employeeId scope when actor does not have customers:read_all', async () => {
    const employeeActor: AuthenticatedUser = {
      id: 'emp-user-1',
      email: 'empleado@crm.local',
      firstName: 'Laura',
      lastName: 'Gómez',
      phone: null,
      status: 'ACTIVE',
      roles: ['EMPLOYEE'],
      permissions: [PERMISSIONS.REPORTS_READ, PERMISSIONS.CUSTOMERS_READ_ASSIGNED],
    };
    repository.findEmployeeIdByUserId.mockResolvedValue('emp-profile-1');
    repository.getReportsOverview.mockResolvedValue({ ...sampleOverview, scope: 'employee' });

    const res = await service.getReportsOverview(employeeActor);

    expect(repository.findEmployeeIdByUserId).toHaveBeenCalledWith('emp-user-1');
    expect(repository.getReportsOverview).toHaveBeenCalledWith('emp-profile-1');
    expect(res.scope).toBe('employee');
  });
});
