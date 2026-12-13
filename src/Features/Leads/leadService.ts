import { apiRequest } from "../../Shared/Api/apiClient";
import type {
  CreateLeadRequest,
  LeadDto,
  LeadQueryParams,
  UpdateLeadRequest,
} from "../../Types/lead";
import type { PaginatedResponse } from "../../Types/pagination";

function buildLeadQueryString(params: LeadQueryParams): string {
  const searchParams = new URLSearchParams();

  if (params.pageIndex !== undefined) {
    searchParams.set("pageIndex", String(params.pageIndex));
  }
  if (params.pageSize !== undefined) {
    searchParams.set("pageSize", String(params.pageSize));
  }
  if (params.search) {
    searchParams.set("search", params.search);
  }
  if (params.sort) {
    searchParams.set("sort", params.sort);
  }
  if (params.sourceId !== undefined) {
    searchParams.set("sourceId", String(params.sourceId));
  }
  if (params.statusId !== undefined) {
    searchParams.set("statusId", String(params.statusId));
  }
  if (params.lostReasonId !== undefined) {
    searchParams.set("lostReasonId", String(params.lostReasonId));
  }
  if (params.interestId !== undefined) {
    searchParams.set("interestId", String(params.interestId));
  }
  if (params.assignedToUserId) {
    searchParams.set("assignedToUserId", params.assignedToUserId);
  }
  if (params.campaignName) {
    searchParams.set("campaignName", params.campaignName);
  }
  if (params.overdueOnly !== undefined) {
    searchParams.set("overdueOnly", String(params.overdueOnly));
  }
  if (params.fromDate) {
    searchParams.set("fromDate", params.fromDate);
  }
  if (params.toDate) {
    searchParams.set("toDate", params.toDate);
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function getLeads(
  params: LeadQueryParams = {}
): Promise<PaginatedResponse<LeadDto>> {
  const queryString = buildLeadQueryString(params);
  return apiRequest<PaginatedResponse<LeadDto>>(`/leads${queryString}`, {
    method: "GET",
  });
}

export function getLeadById(id: number): Promise<LeadDto> {
  return apiRequest<LeadDto>(`/leads/${id}`, {
    method: "GET",
  });
}

export function createLead(payload: CreateLeadRequest): Promise<LeadDto> {
  return apiRequest<LeadDto>("/leads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateLead(
  id: number,
  payload: UpdateLeadRequest
): Promise<LeadDto> {
  return apiRequest<LeadDto>(`/leads/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteLead(id: number): Promise<boolean> {
  return apiRequest<boolean>(`/leads/${id}`, {
    method: "DELETE",
  });
}