import { apiRequest } from "../../Shared/Api/apiClient";
import type { PaginatedResponse } from "../../Types/pagination";
import type {
    CreateSourceRequest,
    SourceDto,
    SourceQueryParams,
    UpdateSourceRequest,
} from "../../Types/source"

function buildQueryString(params?: SourceQueryParams): string {
    if (!params) return "";
    const searchParams = new URLSearchParams();

    if (params.pageIndex !== undefined) {
        searchParams.set("pageIndex", String(params.pageIndex));
    }
    if (params.pageSize !== undefined) {
        const clampedPageSize = Math.min(Math.max(params.pageSize, 1), 10);
        searchParams.set("pageSize", String(clampedPageSize));
    }
    if (params.search && params.search.trim() !== "") {
        searchParams.set("search", params.search.trim());
    }
    if (params.sort && params.sort.trim() !== "") {
        searchParams.set("sort", params.sort.trim());
    }
    if (params.isActive !== undefined) {
        searchParams.set("isActive", String(params.isActive));
    }

    const query = searchParams.toString();
    return query ? `?${query}` : "";
}

export async function getSources(
    params?: SourceQueryParams
): Promise<PaginatedResponse<SourceDto>> {
    const query = buildQueryString(params);
    return apiRequest<PaginatedResponse<SourceDto>>(`/Sources${query}`, {
        method: "GET",
    });
}

export async function createSource(
    payload: CreateSourceRequest
): Promise<SourceDto> {
    return apiRequest<SourceDto>("/Sources", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export async function updateSource(
    id: number,
    payload: UpdateSourceRequest
): Promise<SourceDto> {
    return apiRequest<SourceDto>(`/Sources/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

export async function deleteSource(id: number): Promise<void> {
    return apiRequest<void>(`/Sources/${id}`, {
        method: "DELETE",
    });
}