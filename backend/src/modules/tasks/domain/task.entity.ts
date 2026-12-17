import type { TaskPriority, TaskStatus } from '@prisma/client';

export interface TaskEntity {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  completedAt: Date | null;
  assignedToUserId: string;
  assignedToName: string;
  createdByUserId: string;
  customerId: string | null;
  customerName: string | null;
  opportunityId: string | null;
  opportunityTitle: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListTasksFilter {
  page: number;
  limit: number;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  customerId?: string;
  scopedUserId?: string;
  scopedEmployeeId?: string | null;
  clientOnlyUserId?: string;
}

export interface CreateTaskPersistence {
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date | null;
  completedAt?: Date | null;
  assignedToUserId: string;
  createdByUserId: string;
  customerId?: string | null;
  opportunityId?: string | null;
}

export interface UpdateTaskPersistence {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
  completedAt?: Date | null;
  assignedToUserId?: string;
}
