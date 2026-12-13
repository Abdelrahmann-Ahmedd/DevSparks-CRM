import { apiRequest } from "../../Shared/Api/apiClient";
import type {
  CallLogDto,
  CallLogQueryParams,
  CreateCallLogRequest,
  UpdateCallLogRequest,
} from "../../Types/callLog";
import type { PaginatedResponse } from "../../Types/pagination";

function buildQueryString(params: CallLogQueryParams): string {
  const searchParams = new URLSearchParams();

  if (params.pageIndex !== undefined) {
    searchParams.set("pageIndex", String(params.pageIndex));
  }
  if (params.pageSize !== undefined) {
    searchParams.set("pageSize", String(params.pageSize));
  }
  if (params.search && params.search.trim().length > 0) {
    searchParams.set("search", params.search.trim());
  }
  if (params.sort && params.sort.trim().length > 0) {
    searchParams.set("sort", params.sort.trim());
  }
  if (params.leadId !== undefined) {
    searchParams.set("leadId", String(params.leadId));
  }
  if (params.createdBy && params.createdBy.trim().length > 0) {
    searchParams.set("createdBy", params.createdBy.trim());
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function getCallLogs(
  params: CallLogQueryParams
): Promise<PaginatedResponse<CallLogDto>> {
  return apiRequest<PaginatedResponse<CallLogDto>>(
    `/calllogs${buildQueryString(params)}`,
    {
      method: "GET",
    }
  );
}

export function getCallLogById(id: number): Promise<CallLogDto> {
  return apiRequest<CallLogDto>(`/calllogs/${id}`, {
    method: "GET",
  });
}

export function createCallLog(
  payload: CreateCallLogRequest
): Promise<CallLogDto> {
  return apiRequest<CallLogDto>("/calllogs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCallLog(
  id: number,
  payload: UpdateCallLogRequest
): Promise<CallLogDto> {
  return apiRequest<CallLogDto>(`/calllogs/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteCallLog(id: number): Promise<boolean> {
  return apiRequest<boolean>(`/calllogs/${id}`, {
    method: "DELETE",
  });
}