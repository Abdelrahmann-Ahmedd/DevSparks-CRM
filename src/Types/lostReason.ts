export interface LostReasonDto {
    id: number;
    name: string;
    isActive: boolean;
    createdAt?: string;
}

export interface CreateLostReasonRequest {
    name: string;
    isActive: boolean;
}

export interface UpdateLostReasonRequest {
    name: string;
    isActive: boolean;
}

export interface LostReasonQueryParams {
    pageIndex?: number;
    pageSize?: number;
    search?: string;
    sort?: string;
    isActive?: boolean;
}