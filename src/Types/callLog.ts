export interface CallLogDto {
  id: number;
  leadId: number;
  leadName?: string | null;
  outcome: string;
  notes?: string | null;
  callDate?: string | null;
  nextActionDate?: string | null;
  createdByUserId?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface CreateCallLogRequest {
  leadId: number;
  outcome: string;
  notes?: string;
  callDate?: string;
  nextActionDate?: string | null;
}

export interface UpdateCallLogRequest {
  leadId: number;
  outcome: string;
  notes?: string;
  callDate?: string;
  nextActionDate?: string | null;
}

export interface CallLogQueryParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  leadId?: number;
  createdBy?: string;
}