import { CustomerStatus, CustomerType, UserStatus } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { ForbiddenResourceException } from '../../../common/exceptions/domain.exception';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { CustomerAccessPolicy } from './customer-access.policy';
import type { CustomerEntity } from './customer.entity';

describe('CustomerAccessPolicy', () => {
  const customer: CustomerEntity = {
    id: 'cust-1',
    userId: 'user-client-1',
    type: CustomerType.COMPANY,
    companyName: 'Andes Tech',
    firstName: 'Carlos',
    lastName: 'Cliente',
    email: 'cliente@crm.local',
    phone: null,
    taxId: null,
    address: null,
    status: CustomerStatus.ACTIVE,
    source: null,
    notes: null,
    createdById: 'admin-1',
    activeAssignments: [
      {
        id: 'assign-1',
        employeeId: 'emp-1',
        employeeCode: 'EMP-001',
        employeeName: 'Sofía Comercial',
        employeeEmail: 'empleado@crm.local',
        isPrimary: true,
        assignedAt: new Date(),
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const makeActor = (overrides: Partial<AuthenticatedUser>): AuthenticatedUser => ({
    id: 'actor-1',
    email: 'actor@crm.local',
    firstName: 'Actor',
    lastName: 'Test',
    phone: null,
    status: UserStatus.ACTIVE,
    roles: [],
    permissions: [],
    ...overrides,
  });

  it('allows ADMIN with customers:read:all to read and modify any customer', () => {
    const admin = makeActor({
      roles: ['ADMIN'],
      permissions: [PERMISSIONS.CUSTOMERS_READ_ALL, PERMISSIONS.CUSTOMERS_UPDATE],
    });

    expect(CustomerAccessPolicy.canReadCustomer(admin, customer, null)).toBe(true);
    expect(() => CustomerAccessPolicy.assertCanModifyCustomer(admin, customer, null)).not.toThrow();
  });

  it('allows EMPLOYEE to read/modify only assigned customers and blocks unassigned ones', () => {
    const employee = makeActor({
      roles: ['EMPLOYEE'],
      permissions: [PERMISSIONS.CUSTOMERS_READ_ASSIGNED, PERMISSIONS.CUSTOMERS_UPDATE],
    });

    expect(CustomerAccessPolicy.canReadCustomer(employee, customer, 'emp-1')).toBe(true);
    expect(() =>
      CustomerAccessPolicy.assertCanModifyCustomer(employee, customer, 'emp-1'),
    ).not.toThrow();

    expect(CustomerAccessPolicy.canReadCustomer(employee, customer, 'emp-other')).toBe(false);
    expect(() =>
      CustomerAccessPolicy.assertCanModifyCustomer(employee, customer, 'emp-other'),
    ).toThrow(ForbiddenResourceException);
  });

  it('allows CLIENT to read only their own customer record and blocks other clients (anti-IDOR)', () => {
    const ownClient = makeActor({
      id: 'user-client-1',
      roles: ['CLIENT'],
      permissions: [PERMISSIONS.PROFILE_READ_OWN],
    });
    const otherClient = makeActor({
      id: 'user-client-2',
      roles: ['CLIENT'],
      permissions: [PERMISSIONS.PROFILE_READ_OWN],
    });

    expect(CustomerAccessPolicy.canReadCustomer(ownClient, customer, null)).toBe(true);
    expect(CustomerAccessPolicy.canReadCustomer(otherClient, customer, null)).toBe(false);
    expect(() => CustomerAccessPolicy.assertCanModifyCustomer(ownClient, customer, null)).toThrow(
      ForbiddenResourceException,
    );
  });
});
