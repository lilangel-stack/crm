import type { CustomerStatus, CustomerType } from '@prisma/client';

export interface CustomerAssignmentSummary {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeEmail: string;
  isPrimary: boolean;
  assignedAt: Date;
}

export interface CustomerEntity {
  id: string;
  userId: string | null;
  type: CustomerType;
  companyName: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  taxId: string | null;
  address: string | null;
  status: CustomerStatus;
  source: string | null;
  notes: string | null;
  createdById: string;
  activeAssignments: CustomerAssignmentSummary[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientPortalProfile {
  customerId: string | null;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  companyName: string | null;
  address: string | null;
  taxId: string | null;
  type: CustomerType | null;
  status: CustomerStatus | null;
  assignedExecutive: {
    name: string;
    email: string;
  } | null;
}

export interface ListCustomersFilter {
  page: number;
  limit: number;
  search?: string;
  status?: CustomerStatus;
  type?: CustomerType;
  assignedEmployeeId?: string;
}

export interface CreateCustomerPersistence {
  userId?: string | null;
  type: CustomerType;
  companyName?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  taxId?: string | null;
  address?: string | null;
  status: CustomerStatus;
  source?: string | null;
  notes?: string | null;
  createdById: string;
  autoAssignEmployeeId?: string | null;
}

export interface UpdateCustomerPersistence {
  type?: CustomerType;
  companyName?: string | null;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string | null;
  taxId?: string | null;
  address?: string | null;
  status?: CustomerStatus;
  source?: string | null;
  notes?: string | null;
}
