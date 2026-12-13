import { apiRequest } from "../../Shared/Api/apiClient";
import type {
    CreateStatusRequest,
    StatusDto,
    StatusQueryParams,
    UpdateStatusRequest,
} from "../../Types/status";
import type { PaginatedResponse } from './../../Types/pagination';

function buildStatusQueryString(params: StatusQueryParams): string {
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

export function getStatuses(
    params: StatusQueryParams = {}
): Promise<PaginatedResponse<StatusDto>> {
    const queryString = buildStatusQueryString(params);
    return apiRequest<PaginatedResponse<StatusDto>>(`/status${queryString}`, {
        method: "GET",
    });
}

export function getStatusById(id: number): Promise<StatusDto> {
    return apiRequest<StatusDto>(`/status/${id}`, {
        method: "GET",
    });
}

export function createStatus(payload: CreateStatusRequest): Promise<StatusDto> {
    return apiRequest<StatusDto>("/status", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export function updateStatus(
    id: number,
    payload: UpdateStatusRequest
    ): Promise<StatusDto> {
    return apiRequest<StatusDto>(`/status/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

export function deleteStatus(id: number): Promise<boolean> {
    return apiRequest<boolean>(`/status/${id}`, {
        method: "DELETE",
    });
}