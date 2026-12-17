import type { OpportunityStage } from '@prisma/client';

export interface OpportunityEntity {
  id: string;
  customerId: string;
  customerName: string;
  ownerEmployeeId: string;
  ownerEmployeeCode: string;
  ownerEmployeeName: string;
  title: string;
  description: string | null;
  stage: OpportunityStage;
  amount: number;
  currency: string;
  probability: number;
  expectedCloseDate: Date | null;
  closedAt: Date | null;
  lostReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListOpportunitiesFilter {
  page: number;
  limit: number;
  search?: string;
  stage?: OpportunityStage;
  customerId?: string;
  scopedEmployeeId?: string;
}

export interface CreateOpportunityPersistence {
  customerId: string;
  ownerEmployeeId: string;
  title: string;
  description?: string | null;
  stage: OpportunityStage;
  amount: number;
  currency: string;
  probability: number;
  expectedCloseDate?: Date | null;
  closedAt?: Date | null;
  lostReason?: string | null;
}

export interface UpdateOpportunityPersistence {
  title?: string;
  description?: string | null;
  stage?: OpportunityStage;
  amount?: number;
  currency?: string;
  probability?: number;
  expectedCloseDate?: Date | null;
  closedAt?: Date | null;
  lostReason?: string | null;
  ownerEmployeeId?: string;
}
