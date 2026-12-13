export interface SourceDto {
    id: number;
    name: string;
    isActive: boolean;
    createdAt?: string;
}

export interface CreateSourceRequest {
    name: string;
    isActive?: boolean;
}

export interface UpdateSourceRequest {
    name: string;
    isActive: boolean;
}

export interface SourceQueryParams {
    pageIndex?: number; // الافتراضي: 1
    pageSize?: number;  // الافتراضي: 5، الحد الأقصى: 10
    search?: string;
    sort?: string;
    isActive?: boolean;
}