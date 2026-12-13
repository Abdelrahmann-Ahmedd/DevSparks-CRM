import { apiRequest } from "../../Shared/Api/apiClient";
import type {
  CreateLostReasonRequest,
  LostReasonDto,
  LostReasonQueryParams,
  UpdateLostReasonRequest,
} from "../../Types/lostReason";
import type { PaginatedResponse } from "../../Types/pagination";

function buildLostReasonQueryString(params: LostReasonQueryParams): string {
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
  if (params.isActive !== undefined) {
    searchParams.set("isActive", String(params.isActive));
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function getLostReasons(
  params: LostReasonQueryParams = {}
): Promise<PaginatedResponse<LostReasonDto>> {
  const queryString = buildLostReasonQueryString(params);
  return apiRequest<PaginatedResponse<LostReasonDto>>(
    `/lostreasons${queryString}`,
    {
      method: "GET",
    }
  );
}

export function getLostReasonById(id: number): Promise<LostReasonDto> {
  return apiRequest<LostReasonDto>(`/lostreasons/${id}`, {
    method: "GET",
  });
}

export function createLostReason(
  payload: CreateLostReasonRequest
): Promise<LostReasonDto> {
  return apiRequest<LostReasonDto>("/lostreasons", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateLostReason(
  id: number,
  payload: UpdateLostReasonRequest
): Promise<LostReasonDto> {
  return apiRequest<LostReasonDto>(`/lostreasons/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteLostReason(id: number): Promise<boolean> {
  return apiRequest<boolean>(`/lostreasons/${id}`, {
    method: "DELETE",
  });
}