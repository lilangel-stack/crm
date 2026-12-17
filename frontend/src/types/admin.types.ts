export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';

export interface UserItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: UserStatus;
  roles: string[];
  hasEmployeeProfile: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status?: UserStatus;
  roleCodes: string[];
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  status?: UserStatus;
  roleCodes?: string[];
}

export interface EmployeeItem {
  id: string;
  userId: string;
  employeeCode: string;
  department: string | null;
  jobTitle: string | null;
  hireDate: string | null;
  status: EmployeeStatus;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    status: UserStatus;
    roles: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeePayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  employeeCode: string;
  department?: string;
  jobTitle?: string;
  hireDate?: string;
  status?: EmployeeStatus;
}

export interface UpdateEmployeePayload {
  department?: string;
  jobTitle?: string;
  hireDate?: string;
  status?: EmployeeStatus;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export type SettingValue = string | number | boolean | Record<string, unknown> | unknown[];

export interface SystemSettingItem {
  id: string;
  key: string;
  value: SettingValue;
  category: string;
  description: string | null;
  isPublic: boolean;
  updatedByUserId: string | null;
  updatedAt: string;
}
