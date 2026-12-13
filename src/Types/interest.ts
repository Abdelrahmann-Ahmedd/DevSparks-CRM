export interface InterestDto {
    id: number;
    name: string;
    isActive: boolean;
    createdAt?: string;
}

export interface CreateInterestRequest {
    name: string;
    isActive: boolean;
}

export interface UpdateInterestRequest {
    name: string;
    isActive: boolean;
}

export interface InterestQueryParams {
    pageIndex?: number;
    pageSize?: number;
    search?: string;
    sort?: string;
    isActive?: boolean;
}