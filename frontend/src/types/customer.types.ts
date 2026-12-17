export type CustomerType = 'INDIVIDUAL' | 'COMPANY';
export type CustomerStatus = 'LEAD' | 'PROSPECT' | 'ACTIVE' | 'INACTIVE';

export interface CustomerAssignmentItem {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeEmail: string;
  isPrimary: boolean;
  assignedAt: string;
}

export interface CustomerItem {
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
  activeAssignments: CustomerAssignmentItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerPayload {
  type?: CustomerType;
  companyName?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  taxId?: string;
  address?: string;
  status?: CustomerStatus;
  source?: string;
  notes?: string;
}

export interface UpdateCustomerPayload {
  type?: CustomerType;
  companyName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  taxId?: string;
  address?: string;
  status?: CustomerStatus;
  source?: string;
  notes?: string;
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

export interface UpdateClientProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  companyName?: string;
  address?: string;
}
