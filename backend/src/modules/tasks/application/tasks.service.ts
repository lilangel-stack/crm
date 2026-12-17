import { Inject, Injectable } from '@nestjs/common';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
  ForbiddenResourceException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { NotificationsService } from '../../notifications/application/notifications.service';
import type { TaskEntity } from '../domain/task.entity';
import { TASK_REPOSITORY, type TaskRepository } from '../domain/task.repository';

@Injectable()
export class TasksService {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async list(
    actor: AuthenticatedUser,
    query: {
      page: number;
      limit: number;
      search?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      customerId?: string;
    },
  ): Promise<ApiSuccessResponse<TaskEntity[], PaginationMeta>> {
    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (hasGlobalScope) {
      const { items, total } = await this.taskRepository.findPaginated(query);
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    const canManage = actor.permissions.includes(PERMISSIONS.TASKS_MANAGE);
    if (!canManage) {
      const { items, total } = await this.taskRepository.findPaginated({
        ...query,
        clientOnlyUserId: actor.id,
      });
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    const employeeId = await this.taskRepository.findEmployeeIdByUserId(actor.id);
    const { items, total } = await this.taskRepository.findPaginated({
      ...query,
      scopedUserId: actor.id,
      scopedEmployeeId: employeeId,
    });
    return createPaginatedResponse(items, total, query.page, query.limit);
  }

  async create(
    input: {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
      assignedToUserId?: string;
      customerId?: string;
      opportunityId?: string;
    },
    actor: AuthenticatedUser,
  ): Promise<TaskEntity> {
    const assignedToUserId = input.assignedToUserId ?? actor.id;
    const assigneeExists = await this.taskRepository.userExists(assignedToUserId);
    if (!assigneeExists) {
      throw new EntityNotFoundException('User', assignedToUserId);
    }

    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (input.customerId) {
      const customerExists = await this.taskRepository.customerExists(input.customerId);
      if (!customerExists) {
        throw new EntityNotFoundException('Customer', input.customerId);
      }
      if (!hasGlobalScope) {
        const employeeId = await this.taskRepository.findEmployeeIdByUserId(actor.id);
        const assigned = employeeId
          ? await this.taskRepository.isCustomerAssignedToEmployee(input.customerId, employeeId)
          : false;
        if (!assigned) {
          throw new ForbiddenResourceException(
            'You can only link tasks to customers assigned to you.',
          );
        }
      }
    }

    if (input.opportunityId) {
      const oppExists = await this.taskRepository.opportunityExists(input.opportunityId);
      if (!oppExists) {
        throw new EntityNotFoundException('Opportunity', input.opportunityId);
      }
    }

    const parsedDueDate = input.dueDate ? new Date(input.dueDate) : null;
    if (parsedDueDate && Number.isNaN(parsedDueDate.getTime())) {
      throw new BusinessRuleViolationException('Invalid dueDate provided.');
    }

    const status = input.status ?? TaskStatus.PENDING;
    const created = await this.taskRepository.create({
      title: input.title.trim(),
      description: input.description?.trim() || null,
      status,
      priority: input.priority ?? TaskPriority.MEDIUM,
      dueDate: parsedDueDate,
      completedAt: status === TaskStatus.COMPLETED ? new Date() : null,
      assignedToUserId,
      createdByUserId: actor.id,
      customerId: input.customerId ?? null,
      opportunityId: input.opportunityId ?? null,
    });

    if (assignedToUserId !== actor.id) {
      await this.notificationsService.send({
        recipientUserId: assignedToUserId,
        type: 'TASK_ASSIGNED',
        title: `Nueva tarea asignada: ${created.title}`,
        message: `${actor.firstName} ${actor.lastName} te asignó una tarea con prioridad ${created.priority}.`,
        entityType: 'Task',
        entityId: created.id,
      });
    }

    return created;
  }

  async update(
    id: string,
    input: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
      assignedToUserId?: string;
    },
    actor: AuthenticatedUser,
  ): Promise<TaskEntity> {
    const existing = await this.taskRepository.findById(id);
    if (!existing) {
      throw new EntityNotFoundException('Task', id);
    }

    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (!hasGlobalScope) {
      const isOwnTask =
        existing.assignedToUserId === actor.id || existing.createdByUserId === actor.id;
      let isAssignedCustomerTask = false;
      if (!isOwnTask && existing.customerId) {
        const employeeId = await this.taskRepository.findEmployeeIdByUserId(actor.id);
        isAssignedCustomerTask = employeeId
          ? await this.taskRepository.isCustomerAssignedToEmployee(existing.customerId, employeeId)
          : false;
      }

      if (!isOwnTask && !isAssignedCustomerTask) {
        throw new ForbiddenResourceException('You do not have permission to modify this task.');
      }
    }

    let completedAt: Date | null | undefined;
    if (input.status !== undefined) {
      if (input.status === TaskStatus.COMPLETED && !existing.completedAt) {
        completedAt = new Date();
      } else if (input.status !== TaskStatus.COMPLETED && existing.completedAt) {
        completedAt = null;
      }
    }

    const parsedDueDate =
      input.dueDate !== undefined ? (input.dueDate ? new Date(input.dueDate) : null) : undefined;
    if (parsedDueDate && Number.isNaN(parsedDueDate.getTime())) {
      throw new BusinessRuleViolationException('Invalid dueDate provided.');
    }

    return this.taskRepository.update(id, {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() || null } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(parsedDueDate !== undefined ? { dueDate: parsedDueDate } : {}),
      ...(completedAt !== undefined ? { completedAt } : {}),
      ...(input.assignedToUserId !== undefined ? { assignedToUserId: input.assignedToUserId } : {}),
    });
  }
}
