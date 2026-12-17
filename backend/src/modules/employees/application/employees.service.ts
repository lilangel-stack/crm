import { Inject, Injectable } from '@nestjs/common';
import { EmployeeStatus } from '@prisma/client';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import { AuditService } from '../../audit/application/audit.service';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from '../../auth/domain/password-hasher.port';
import type { EmployeeEntity, ListEmployeesFilter } from '../domain/employee.entity';
import { EMPLOYEE_REPOSITORY, type EmployeeRepository } from '../domain/employee.repository';

export interface EmployeeActionMeta {
  actorUserId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface CreateEmployeeCommand {
  existingUserId?: string;
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  employeeCode: string;
  department?: string;
  jobTitle?: string;
  hireDate?: string;
  status?: EmployeeStatus;
}

@Injectable()
export class EmployeesService {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    private readonly auditService: AuditService,
  ) {}

  async list(
    filter: ListEmployeesFilter,
  ): Promise<ApiSuccessResponse<EmployeeEntity[], PaginationMeta>> {
    const { items, total } = await this.employeeRepository.findPaginated(filter);
    return createPaginatedResponse(items, total, filter.page, filter.limit);
  }

  async getById(id: string): Promise<EmployeeEntity> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new EntityNotFoundException('Employee', id);
    }
    return employee;
  }

  async create(command: CreateEmployeeCommand, meta: EmployeeActionMeta): Promise<EmployeeEntity> {
    const normalizedCode = command.employeeCode.trim().toUpperCase();
    const existingByCode = await this.employeeRepository.findByEmployeeCode(normalizedCode);
    if (existingByCode) {
      throw new ConflictDomainException(`Employee with code '${normalizedCode}' already exists.`);
    }

    const parsedHireDate = command.hireDate ? new Date(command.hireDate) : null;
    if (parsedHireDate && Number.isNaN(parsedHireDate.getTime())) {
      throw new BusinessRuleViolationException('Invalid hireDate value provided.');
    }

    let created: EmployeeEntity;
    if (command.existingUserId) {
      const userExists = await this.employeeRepository.userExistsById(command.existingUserId);
      if (!userExists) {
        throw new EntityNotFoundException('User', command.existingUserId);
      }

      const existingProfile = await this.employeeRepository.findByUserId(command.existingUserId);
      if (existingProfile) {
        throw new ConflictDomainException(
          'The selected user already has an associated employee profile.',
        );
      }

      created = await this.employeeRepository.createForExistingUser({
        userId: command.existingUserId,
        employeeCode: normalizedCode,
        department: command.department?.trim() || null,
        jobTitle: command.jobTitle?.trim() || null,
        hireDate: parsedHireDate,
        status: command.status ?? EmployeeStatus.ACTIVE,
        assignedById: meta.actorUserId,
      });
    } else {
      if (!command.email || !command.password || !command.firstName || !command.lastName) {
        throw new BusinessRuleViolationException(
          'email, password, firstName and lastName are required when creating a new employee account.',
        );
      }

      const normalizedEmail = command.email.trim().toLowerCase();
      const emailTaken = await this.employeeRepository.userExistsByEmail(normalizedEmail);
      if (emailTaken) {
        throw new ConflictDomainException('A user with this email already exists.');
      }

      const passwordHash = await this.passwordHasher.hash(command.password);
      created = await this.employeeRepository.createWithNewUser({
        email: normalizedEmail,
        passwordHash,
        firstName: command.firstName.trim(),
        lastName: command.lastName.trim(),
        phone: command.phone?.trim() || null,
        employeeCode: normalizedCode,
        department: command.department?.trim() || null,
        jobTitle: command.jobTitle?.trim() || null,
        hireDate: parsedHireDate,
        status: command.status ?? EmployeeStatus.ACTIVE,
        assignedById: meta.actorUserId,
      });
    }

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'EMPLOYEE_CREATED',
      entityType: 'Employee',
      entityId: created.id,
      newData: {
        employeeCode: created.employeeCode,
        userId: created.userId,
        department: created.department,
        jobTitle: created.jobTitle,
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
      department?: string;
      jobTitle?: string;
      hireDate?: string;
      status?: EmployeeStatus;
      firstName?: string;
      lastName?: string;
      phone?: string;
    },
    meta: EmployeeActionMeta,
  ): Promise<EmployeeEntity> {
    const existing = await this.getById(id);

    let parsedHireDate: Date | null | undefined;
    if (input.hireDate !== undefined) {
      parsedHireDate = input.hireDate ? new Date(input.hireDate) : null;
      if (parsedHireDate && Number.isNaN(parsedHireDate.getTime())) {
        throw new BusinessRuleViolationException('Invalid hireDate value provided.');
      }
    }

    const updated = await this.employeeRepository.update(id, {
      ...(input.department !== undefined ? { department: input.department.trim() || null } : {}),
      ...(input.jobTitle !== undefined ? { jobTitle: input.jobTitle.trim() || null } : {}),
      ...(parsedHireDate !== undefined ? { hireDate: parsedHireDate } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
    });

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'EMPLOYEE_UPDATED',
      entityType: 'Employee',
      entityId: updated.id,
      previousData: {
        department: existing.department,
        jobTitle: existing.jobTitle,
        status: existing.status,
      },
      newData: {
        department: updated.department,
        jobTitle: updated.jobTitle,
        status: updated.status,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }
}
