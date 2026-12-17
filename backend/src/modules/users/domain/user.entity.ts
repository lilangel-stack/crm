import type { UserStatus } from '@prisma/client';

export interface UserEntity {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: UserStatus;
  roles: string[];
  hasEmployeeProfile: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListUsersFilter {
  page: number;
  limit: number;
  search?: string;
  status?: UserStatus;
  roleCode?: string;
}

export interface CreateUserPersistenceInput {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  status: UserStatus;
  roleIds: string[];
  assignedById: string;
}

export interface UpdateUserPersistenceInput {
  firstName?: string;
  lastName?: string;
  phone?: string | null;
  status?: UserStatus;
  roleIds?: string[];
  assignedById?: string;
  revokeSessions?: boolean;
}
