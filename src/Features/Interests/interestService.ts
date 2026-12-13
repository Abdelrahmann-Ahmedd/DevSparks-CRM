import { apiRequest } from "../../Shared/Api/apiClient";
import type {
    CreateInterestRequest,
    InterestDto,
    InterestQueryParams,
    UpdateInterestRequest,
} from "../../Types/interest";
import type { PaginatedResponse } from "../../Types/pagination"; 

function buildInterestQueryString(params: InterestQueryParams): string {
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

export function getInterests(
    params: InterestQueryParams = {}
): Promise<PaginatedResponse<InterestDto>> {
    const queryString = buildInterestQueryString(params);
    return apiRequest<PaginatedResponse<InterestDto>>(
        `/interests${queryString}`,
        {
        method: "GET",
        }
    );
}

export function getInterestById(id: number): Promise<InterestDto> {
    return apiRequest<InterestDto>(`/interests/${id}`, {
        method: "GET",
    });
}

export function createInterest(
    payload: CreateInterestRequest    
): Promise<InterestDto> {
    return apiRequest<InterestDto>("/interests", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export function updateInterest(
    id: number,
    payload: UpdateInterestRequest
): Promise<InterestDto> {
    return apiRequest<InterestDto>(`/interests/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

export function deleteInterest(id: number): Promise<boolean> {
    return apiRequest<boolean>(`/interests/${id}`, {
        method: "DELETE",
    });
}