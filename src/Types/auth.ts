export type UserRole = "SalesManager" | "Salesperson" | (string & {});

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    displayName: string;
    phoneNumber: string;
    password: string;
}

export interface UserDto {
    email: string;
    displayName: string;
    token: string;
}

export interface ApiErrorResponse {
    statusCode: number;
    message: string;
    errors?: string[];
}