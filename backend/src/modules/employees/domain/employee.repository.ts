import type {
  CreateEmployeeForExistingUserPersistence,
  CreateEmployeeWithNewUserPersistence,
  EmployeeEntity,
  ListEmployeesFilter,
  UpdateEmployeePersistence,
} from './employee.entity';

export const EMPLOYEE_REPOSITORY = Symbol('EMPLOYEE_REPOSITORY');

export interface EmployeeRepository {
  findPaginated(filter: ListEmployeesFilter): Promise<{ items: EmployeeEntity[]; total: number }>;
  findById(id: string): Promise<EmployeeEntity | null>;
  findByUserId(userId: string): Promise<EmployeeEntity | null>;
  findByEmployeeCode(code: string): Promise<EmployeeEntity | null>;
  userExistsByEmail(email: string): Promise<boolean>;
  userExistsById(userId: string): Promise<boolean>;
  createWithNewUser(input: CreateEmployeeWithNewUserPersistence): Promise<EmployeeEntity>;
  createForExistingUser(input: CreateEmployeeForExistingUserPersistence): Promise<EmployeeEntity>;
  update(id: string, input: UpdateEmployeePersistence): Promise<EmployeeEntity>;
}
