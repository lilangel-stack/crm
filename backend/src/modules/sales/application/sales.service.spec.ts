import { OpportunityStage, UserStatus } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { ForbiddenResourceException } from '../../../common/exceptions/domain.exception';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { AuditService } from '../../audit/application/audit.service';
import type { OpportunityRepository } from '../domain/opportunity.repository';
import { SalesService } from './sales.service';

describe('SalesService', () => {
  const employeeActor: AuthenticatedUser = {
    id: 'user-emp-1',
    email: 'empleado@crm.local',
    firstName: 'Sofía',
    lastName: 'Comercial',
    phone: null,
    status: UserStatus.ACTIVE,
    roles: ['EMPLOYEE'],
    permissions: [
      PERMISSIONS.CUSTOMERS_READ_ASSIGNED,
      PERMISSIONS.SALES_READ,
      PERMISSIONS.SALES_MANAGE,
    ],
  };

  const createDeps = (): {
    service: SalesService;
    repo: jest.Mocked<OpportunityRepository>;
    audit: jest.Mocked<AuditService>;
  } => {
    const repo: jest.Mocked<OpportunityRepository> = {
      findEmployeeIdByUserId: jest.fn(),
      findPrimaryEmployeeIdForCustomer: jest.fn(),
      isCustomerAssignedToEmployee: jest.fn(),
      customerExists: jest.fn(),
      employeeExists: jest.fn(),
      getDefaultCurrency: jest.fn().mockResolvedValue('USD'),
      findPaginated: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    const audit = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;

    return { service: new SalesService(repo, audit), repo, audit };
  };

  it('rejects EMPLOYEE creating an opportunity for an unassigned customer', async () => {
    const { service, repo } = createDeps();
    repo.customerExists.mockResolvedValue(true);
    repo.findEmployeeIdByUserId.mockResolvedValue('emp-1');
    repo.isCustomerAssignedToEmployee.mockResolvedValue(false);

    await expect(
      service.create({ customerId: 'cust-unassigned', title: 'Deal 1' }, employeeActor),
    ).rejects.toThrow(ForbiddenResourceException);
  });

  it('sets closedAt and probability 100 when creating an opportunity directly as WON', async () => {
    const { service, repo, audit } = createDeps();
    repo.customerExists.mockResolvedValue(true);
    repo.findEmployeeIdByUserId.mockResolvedValue('emp-1');
    repo.isCustomerAssignedToEmployee.mockResolvedValue(true);
    repo.employeeExists.mockResolvedValue(true);
    repo.create.mockImplementation(async (input) => ({
      id: 'opp-1',
      customerId: input.customerId,
      customerName: 'Andes Tech',
      ownerEmployeeId: input.ownerEmployeeId,
      ownerEmployeeCode: 'EMP-001',
      ownerEmployeeName: 'Sofía Comercial',
      title: input.title,
      description: input.description ?? null,
      stage: input.stage,
      amount: input.amount,
      currency: input.currency,
      probability: input.probability,
      expectedCloseDate: input.expectedCloseDate ?? null,
      closedAt: input.closedAt ?? null,
      lostReason: input.lostReason ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const created = await service.create(
      { customerId: 'cust-1', title: 'Cierre rápido', stage: OpportunityStage.WON, amount: 5000 },
      employeeActor,
    );

    expect(created.probability).toBe(100);
    expect(created.closedAt).not.toBeNull();
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'OPPORTUNITY_CREATED' }),
    );
  });
});
