import type {
  CreateCustomerPersistence,
  CustomerEntity,
  ListCustomersFilter,
  UpdateCustomerPersistence,
} from './customer.entity';

export const CUSTOMER_REPOSITORY = Symbol('CUSTOMER_REPOSITORY');

export interface CustomerRepository {
  findEmployeeIdByUserId(userId: string): Promise<string | null>;
  findUserIdByEmployeeId(employeeId: string): Promise<string | null>;
  employeeExists(employeeId: string): Promise<boolean>;
  userExists(userId: string): Promise<boolean>;
  findPaginated(filter: ListCustomersFilter): Promise<{ items: CustomerEntity[]; total: number }>;
  findById(id: string): Promise<CustomerEntity | null>;
  findByUserId(userId: string): Promise<CustomerEntity | null>;
  create(input: CreateCustomerPersistence): Promise<CustomerEntity>;
  update(id: string, input: UpdateCustomerPersistence): Promise<CustomerEntity>;
  softDelete(id: string): Promise<void>;
  assignEmployee(input: {
    customerId: string;
    employeeId: string;
    isPrimary: boolean;
    assignedById: string;
  }): Promise<CustomerEntity>;
  unassignEmployee(customerId: string, assignmentId: string): Promise<CustomerEntity>;
  updateClientProfile(
    userId: string,
    input: {
      firstName?: string;
      lastName?: string;
      phone?: string | null;
      companyName?: string | null;
      address?: string | null;
    },
  ): Promise<CustomerEntity | null>;
}
