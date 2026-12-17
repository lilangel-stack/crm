import type {
  ActivityEntity,
  CreateActivityPersistence,
  ListActivitiesFilter,
} from './activity.entity';

export const ACTIVITY_REPOSITORY = Symbol('ACTIVITY_REPOSITORY');

export interface ActivityRepository {
  findEmployeeIdByUserId(userId: string): Promise<string | null>;
  findCustomerIdByUserId(userId: string): Promise<string | null>;
  isCustomerAssignedToEmployee(customerId: string, employeeId: string): Promise<boolean>;
  customerExists(customerId: string): Promise<boolean>;
  opportunityExists(opportunityId: string): Promise<boolean>;
  findPaginated(filter: ListActivitiesFilter): Promise<{ items: ActivityEntity[]; total: number }>;
  create(input: CreateActivityPersistence): Promise<ActivityEntity>;
}
