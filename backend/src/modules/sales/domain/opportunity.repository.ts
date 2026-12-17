import type {
  CreateOpportunityPersistence,
  ListOpportunitiesFilter,
  OpportunityEntity,
  UpdateOpportunityPersistence,
} from './opportunity.entity';

export const OPPORTUNITY_REPOSITORY = Symbol('OPPORTUNITY_REPOSITORY');

export interface OpportunityRepository {
  findEmployeeIdByUserId(userId: string): Promise<string | null>;
  findPrimaryEmployeeIdForCustomer(customerId: string): Promise<string | null>;
  isCustomerAssignedToEmployee(customerId: string, employeeId: string): Promise<boolean>;
  customerExists(customerId: string): Promise<boolean>;
  employeeExists(employeeId: string): Promise<boolean>;
  getDefaultCurrency(): Promise<string>;
  findPaginated(
    filter: ListOpportunitiesFilter,
  ): Promise<{ items: OpportunityEntity[]; total: number }>;
  findById(id: string): Promise<OpportunityEntity | null>;
  create(input: CreateOpportunityPersistence): Promise<OpportunityEntity>;
  update(id: string, input: UpdateOpportunityPersistence): Promise<OpportunityEntity>;
}
