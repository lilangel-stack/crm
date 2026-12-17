import type { EmployeeStatus, UserStatus } from '@prisma/client';

export interface EmployeeUserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: UserStatus;
  roles: string[];
}

export interface EmployeeEntity {
  id: string;
  userId: string;
  employeeCode: string;
  department: string | null;
  jobTitle: string | null;
  hireDate: Date | null;
  status: EmployeeStatus;
  user: EmployeeUserSummary;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListEmployeesFilter {
  page: number;
  limit: number;
  search?: string;
  status?: EmployeeStatus;
  department?: string;
}

export interface CreateEmployeeWithNewUserPersistence {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  employeeCode: string;
  department?: string | null;
  jobTitle?: string | null;
  hireDate?: Date | null;
  status: EmployeeStatus;
  assignedById: string;
}

export interface CreateEmployeeForExistingUserPersistence {
  userId: string;
  employeeCode: string;
  department?: string | null;
  jobTitle?: string | null;
  hireDate?: Date | null;
  status: EmployeeStatus;
  assignedById: string;
}

export interface UpdateEmployeePersistence {
  department?: string | null;
  jobTitle?: string | null;
  hireDate?: Date | null;
  status?: EmployeeStatus;
  firstName?: string;
  lastName?: string;
  phone?: string | null;
}
