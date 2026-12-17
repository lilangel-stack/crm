import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { ForbiddenResourceException } from '../../../common/exceptions/domain.exception';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { CustomerEntity } from './customer.entity';

export class CustomerAccessPolicy {
  static canReadAll(actor: AuthenticatedUser): boolean {
    return actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
  }

  static canReadAssigned(actor: AuthenticatedUser): boolean {
    return actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ASSIGNED);
  }

  static isAssignedToEmployee(customer: CustomerEntity, employeeId: string | null): boolean {
    if (!employeeId) {
      return false;
    }
    return customer.activeAssignments.some((assignment) => assignment.employeeId === employeeId);
  }

  static isOwnCustomerRecord(actor: AuthenticatedUser, customer: CustomerEntity): boolean {
    return customer.userId !== null && customer.userId === actor.id;
  }

  static canReadCustomer(
    actor: AuthenticatedUser,
    customer: CustomerEntity,
    activeEmployeeId: string | null,
  ): boolean {
    if (this.canReadAll(actor)) {
      return true;
    }

    if (this.canReadAssigned(actor) && this.isAssignedToEmployee(customer, activeEmployeeId)) {
      return true;
    }

    if (
      actor.permissions.includes(PERMISSIONS.PROFILE_READ_OWN) &&
      this.isOwnCustomerRecord(actor, customer)
    ) {
      return true;
    }

    return false;
  }

  static assertCanModifyCustomer(
    actor: AuthenticatedUser,
    customer: CustomerEntity,
    activeEmployeeId: string | null,
  ): void {
    if (!actor.permissions.includes(PERMISSIONS.CUSTOMERS_UPDATE)) {
      throw new ForbiddenResourceException('You do not have permission to update customers.');
    }

    if (this.canReadAll(actor)) {
      return;
    }

    if (this.canReadAssigned(actor) && this.isAssignedToEmployee(customer, activeEmployeeId)) {
      return;
    }

    throw new ForbiddenResourceException('You can only update customers assigned to your account.');
  }
}
