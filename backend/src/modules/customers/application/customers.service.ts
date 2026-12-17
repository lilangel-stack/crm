import { Inject, Injectable } from '@nestjs/common';
import { CustomerStatus, CustomerType } from '@prisma/client';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  ConflictDomainException,
  EntityNotFoundException,
  ForbiddenResourceException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { AuditService } from '../../audit/application/audit.service';
import { NotificationsService } from '../../notifications/application/notifications.service';
import { CustomerAccessPolicy } from '../domain/customer-access.policy';
import type { ClientPortalProfile, CustomerEntity } from '../domain/customer.entity';
import { CUSTOMER_REPOSITORY, type CustomerRepository } from '../domain/customer.repository';

export interface CustomerActionMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class CustomersService {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    private readonly auditService: AuditService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async list(
    actor: AuthenticatedUser,
    query: {
      page: number;
      limit: number;
      search?: string;
      status?: CustomerStatus;
      type?: CustomerType;
    },
  ): Promise<ApiSuccessResponse<CustomerEntity[], PaginationMeta>> {
    if (CustomerAccessPolicy.canReadAll(actor)) {
      const { items, total } = await this.customerRepository.findPaginated(query);
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    if (CustomerAccessPolicy.canReadAssigned(actor)) {
      const employeeId = await this.customerRepository.findEmployeeIdByUserId(actor.id);
      if (!employeeId) {
        return createPaginatedResponse([], 0, query.page, query.limit);
      }

      const { items, total } = await this.customerRepository.findPaginated({
        ...query,
        assignedEmployeeId: employeeId,
      });
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    throw new ForbiddenResourceException('You do not have permission to list customers.');
  }

  async getById(
    id: string,
    actor: AuthenticatedUser,
    meta: CustomerActionMeta = {},
  ): Promise<CustomerEntity> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new EntityNotFoundException('Customer', id);
    }

    const employeeId = CustomerAccessPolicy.canReadAll(actor)
      ? null
      : await this.customerRepository.findEmployeeIdByUserId(actor.id);

    const allowed = CustomerAccessPolicy.canReadCustomer(actor, customer, employeeId);
    if (!allowed) {
      await this.auditService.record({
        actorUserId: actor.id,
        action: 'UNAUTHORIZED_CUSTOMER_ACCESS_ATTEMPT',
        entityType: 'Customer',
        entityId: id,
        newData: { actorRoles: actor.roles },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      throw new ForbiddenResourceException('You do not have access to this customer record.');
    }

    return customer;
  }

  async create(
    input: {
      userId?: string;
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
    },
    actor: AuthenticatedUser,
    meta: CustomerActionMeta = {},
  ): Promise<CustomerEntity> {
    if (input.userId) {
      const userExists = await this.customerRepository.userExists(input.userId);
      if (!userExists) {
        throw new EntityNotFoundException('User', input.userId);
      }
      const existingByUser = await this.customerRepository.findByUserId(input.userId);
      if (existingByUser) {
        throw new ConflictDomainException(
          'This user is already linked to another customer record.',
        );
      }
    }

    // If an employee without global scope creates a customer, auto-assign it to them.
    const autoAssignEmployeeId = CustomerAccessPolicy.canReadAll(actor)
      ? null
      : await this.customerRepository.findEmployeeIdByUserId(actor.id);

    const created = await this.customerRepository.create({
      userId: input.userId ?? null,
      type: input.type ?? CustomerType.INDIVIDUAL,
      companyName: input.companyName?.trim() || null,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || null,
      taxId: input.taxId?.trim() || null,
      address: input.address?.trim() || null,
      status: input.status ?? CustomerStatus.LEAD,
      source: input.source?.trim() || null,
      notes: input.notes?.trim() || null,
      createdById: actor.id,
      autoAssignEmployeeId,
    });

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'CUSTOMER_CREATED',
      entityType: 'Customer',
      entityId: created.id,
      newData: {
        email: created.email,
        companyName: created.companyName,
        status: created.status,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return created;
  }

  async update(
    id: string,
    input: {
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
    },
    actor: AuthenticatedUser,
    meta: CustomerActionMeta = {},
  ): Promise<CustomerEntity> {
    const existing = await this.customerRepository.findById(id);
    if (!existing) {
      throw new EntityNotFoundException('Customer', id);
    }

    const employeeId = CustomerAccessPolicy.canReadAll(actor)
      ? null
      : await this.customerRepository.findEmployeeIdByUserId(actor.id);

    try {
      CustomerAccessPolicy.assertCanModifyCustomer(actor, existing, employeeId);
    } catch (error) {
      await this.auditService.record({
        actorUserId: actor.id,
        action: 'UNAUTHORIZED_CUSTOMER_ACCESS_ATTEMPT',
        entityType: 'Customer',
        entityId: id,
        newData: { operation: 'update', actorRoles: actor.roles },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      throw error;
    }

    const updated = await this.customerRepository.update(id, {
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.companyName !== undefined ? { companyName: input.companyName.trim() || null } : {}),
      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
      ...(input.email !== undefined ? { email: input.email.trim().toLowerCase() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
      ...(input.taxId !== undefined ? { taxId: input.taxId.trim() || null } : {}),
      ...(input.address !== undefined ? { address: input.address.trim() || null } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.source !== undefined ? { source: input.source.trim() || null } : {}),
      ...(input.notes !== undefined ? { notes: input.notes.trim() || null } : {}),
    });

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'CUSTOMER_UPDATED',
      entityType: 'Customer',
      entityId: updated.id,
      previousData: {
        status: existing.status,
        companyName: existing.companyName,
        email: existing.email,
      },
      newData: {
        status: updated.status,
        companyName: updated.companyName,
        email: updated.email,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }

  async softDelete(
    id: string,
    actor: AuthenticatedUser,
    meta: CustomerActionMeta = {},
  ): Promise<void> {
    const existing = await this.customerRepository.findById(id);
    if (!existing) {
      throw new EntityNotFoundException('Customer', id);
    }

    await this.customerRepository.softDelete(id);

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'CUSTOMER_DELETED',
      entityType: 'Customer',
      entityId: existing.id,
      previousData: { email: existing.email, companyName: existing.companyName },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }

  async assignEmployee(
    customerId: string,
    input: { employeeId: string; isPrimary?: boolean },
    actor: AuthenticatedUser,
    meta: CustomerActionMeta = {},
  ): Promise<CustomerEntity> {
    const existing = await this.customerRepository.findById(customerId);
    if (!existing) {
      throw new EntityNotFoundException('Customer', customerId);
    }

    const employeeExists = await this.customerRepository.employeeExists(input.employeeId);
    if (!employeeExists) {
      throw new EntityNotFoundException('Employee', input.employeeId);
    }

    const updated = await this.customerRepository.assignEmployee({
      customerId,
      employeeId: input.employeeId,
      isPrimary: input.isPrimary ?? false,
      assignedById: actor.id,
    });

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'CUSTOMER_ASSIGNED',
      entityType: 'Customer',
      entityId: customerId,
      newData: { employeeId: input.employeeId, isPrimary: input.isPrimary ?? false },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    const employeeUserId = await this.customerRepository.findUserIdByEmployeeId(input.employeeId);
    if (employeeUserId) {
      const displayName = existing.companyName ?? `${existing.firstName} ${existing.lastName}`;
      await this.notificationsService.send({
        recipientUserId: employeeUserId,
        type: 'CUSTOMER_ASSIGNED',
        title: `Cliente asignado: ${displayName}`,
        message: `Se te ha asignado la gestión comercial de ${displayName}.`,
        entityType: 'Customer',
        entityId: customerId,
      });
    }

    return updated;
  }

  async unassignEmployee(
    customerId: string,
    assignmentId: string,
    actor: AuthenticatedUser,
    meta: CustomerActionMeta = {},
  ): Promise<CustomerEntity> {
    const existing = await this.customerRepository.findById(customerId);
    if (!existing) {
      throw new EntityNotFoundException('Customer', customerId);
    }

    const updated = await this.customerRepository.unassignEmployee(customerId, assignmentId);

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'CUSTOMER_UNASSIGNED',
      entityType: 'Customer',
      entityId: customerId,
      previousData: { assignmentId },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }

  async getClientPortalProfile(actor: AuthenticatedUser): Promise<ClientPortalProfile> {
    const customer = await this.customerRepository.findByUserId(actor.id);
    const primaryAssignment =
      customer?.activeAssignments.find((a) => a.isPrimary) ??
      customer?.activeAssignments[0] ??
      null;

    return {
      customerId: customer?.id ?? null,
      userId: actor.id,
      email: actor.email,
      firstName: customer?.firstName ?? actor.firstName,
      lastName: customer?.lastName ?? actor.lastName,
      phone: customer?.phone ?? actor.phone,
      companyName: customer?.companyName ?? null,
      address: customer?.address ?? null,
      taxId: customer?.taxId ?? null,
      type: customer?.type ?? null,
      status: customer?.status ?? null,
      assignedExecutive: primaryAssignment
        ? {
            name: primaryAssignment.employeeName,
            email: primaryAssignment.employeeEmail,
          }
        : null,
    };
  }

  async updateClientPortalProfile(
    actor: AuthenticatedUser,
    input: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      companyName?: string;
      address?: string;
    },
  ): Promise<ClientPortalProfile> {
    const updatedCustomer = await this.customerRepository.updateClientProfile(actor.id, {
      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
      ...(input.companyName !== undefined ? { companyName: input.companyName.trim() || null } : {}),
      ...(input.address !== undefined ? { address: input.address.trim() || null } : {}),
    });

    const primaryAssignment =
      updatedCustomer?.activeAssignments.find((a) => a.isPrimary) ??
      updatedCustomer?.activeAssignments[0] ??
      null;

    return {
      customerId: updatedCustomer?.id ?? null,
      userId: actor.id,
      email: actor.email,
      firstName: updatedCustomer?.firstName ?? input.firstName?.trim() ?? actor.firstName,
      lastName: updatedCustomer?.lastName ?? input.lastName?.trim() ?? actor.lastName,
      phone: updatedCustomer?.phone ?? input.phone?.trim() ?? actor.phone,
      companyName: updatedCustomer?.companyName ?? null,
      address: updatedCustomer?.address ?? null,
      taxId: updatedCustomer?.taxId ?? null,
      type: updatedCustomer?.type ?? null,
      status: updatedCustomer?.status ?? null,
      assignedExecutive: primaryAssignment
        ? {
            name: primaryAssignment.employeeName,
            email: primaryAssignment.employeeEmail,
          }
        : null,
    };
  }
}
