import type {
  CreateTaskPersistence,
  ListTasksFilter,
  TaskEntity,
  UpdateTaskPersistence,
} from './task.entity';

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY');

export interface TaskRepository {
  findEmployeeIdByUserId(userId: string): Promise<string | null>;
  isCustomerAssignedToEmployee(customerId: string, employeeId: string): Promise<boolean>;
  userExists(userId: string): Promise<boolean>;
  customerExists(customerId: string): Promise<boolean>;
  opportunityExists(opportunityId: string): Promise<boolean>;
  findPaginated(filter: ListTasksFilter): Promise<{ items: TaskEntity[]; total: number }>;
  findById(id: string): Promise<TaskEntity | null>;
  create(input: CreateTaskPersistence): Promise<TaskEntity>;
  update(id: string, input: UpdateTaskPersistence): Promise<TaskEntity>;
}
