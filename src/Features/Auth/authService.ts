import { apiRequest } from "../../Shared/Api/apiClient";
import type { LoginRequest, UserDto } from "../../Types/auth";

export async function loginUser(credentials: LoginRequest): Promise<UserDto> {
    return apiRequest<UserDto>("/Account/Login", {
        method: "POST",
        body: JSON.stringify(credentials),
    });
}

export async function getCurrentUser(): Promise<UserDto> {
    return apiRequest<UserDto>("/Account/CurrentUser", {
        method: "GET",
    });
}