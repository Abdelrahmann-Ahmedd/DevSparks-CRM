import type { StatusCategoryApiValue } from "./status";

export interface LeadInterestDto {
  id: number;
  name: string;
}

export interface LeadDto {
  id: number;
  fullName: string;
  phone: string;
  email?: string | null;
  campaignName?: string | null;
  notes?: string | null;
  nextActionDate?: string | null;
  assignedToUserId?: string | null;
  assignedToName?: string | null;
  sourceId: number;
  sourceName?: string | null;
  statusId: number;
  statusName?: string | null;
  statusCategory?: StatusCategoryApiValue;
  lostReasonId?: number | null;
  lostReasonName?: string | null;
  interestIds?: number[];
  interests?: LeadInterestDto[];
  createdAt?: string;
  updatedAt?: string | null;
}

export interface CreateLeadRequest {
  fullName: string;
  phone: string;
  email?: string;
  campaignName?: string;
  notes?: string;
  nextActionDate?: string | null;
  assignedToUserId?: string | null;
  sourceId: number;
  statusId: number;
  lostReasonId?: number | null;
  interestIds: number[];
}

export interface UpdateLeadRequest {
  fullName: string;
  phone: string;
  email?: string;
  campaignName?: string;
  notes?: string;
  nextActionDate?: string | null;
  assignedToUserId?: string | null;
  sourceId: number;
  statusId: number;
  lostReasonId?: number | null;
  interestIds: number[];
}

export interface LeadQueryParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  statusId?: number;
  interestId?: number;
  sourceId?: number;
  lostReasonId?: number;
  assignedToId?: string;
  assignedToUserId?: string;
  campaignName?: string;
  overdueOnly?: boolean;
  fromDate?: string;
  toDate?: string;
}