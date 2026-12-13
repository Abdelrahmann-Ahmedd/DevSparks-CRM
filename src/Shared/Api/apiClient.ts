import type { ApiErrorResponse } from "../../Types/auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");
const TOKEN_STORAGE_KEY = "devsparks_auth_token";

type UnauthorizedHandler = () => void;
let onUnauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
    onUnauthorizedHandler = handler;
}

export class ApiClientError extends Error {
    statusCode: number;
    errors?: string[];

    constructor(statusCode: number, message: string, errors?: string[]) {
        super(message);
        this.name = "ApiClientError";
        this.statusCode = statusCode;
        this.errors = errors;
    }
}

export function getAuthToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearAuthToken(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    if (!BASE_URL) {
        throw new ApiClientError(
        500,
        "VITE_API_BASE_URL is not configured in environment variables."
        );
    }

    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${BASE_URL}${normalizedEndpoint}`;

    const headers = new Headers(options.headers);
    if (!headers.has("Content-Type") && options.body) {
        headers.set("Content-Type", "application/json");
    }

    const token = getAuthToken();
    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    let response: Response;
    try {
        response = await fetch(url, {
        ...options,
        headers,
        });
    } catch {
        throw new ApiClientError(0, "Network error. Unable to reach the server.");
    }

    if (response.status === 401) {
        clearAuthToken();
        onUnauthorizedHandler?.();
    }

    const rawText = await response.text();

    if (!response.ok) {
        let errorData: Partial<ApiErrorResponse> | null = null;
        if (rawText) {
        try {
            errorData = JSON.parse(rawText) as Partial<ApiErrorResponse>;
        } catch {
            errorData = null;
        }
        }

        throw new ApiClientError(
        errorData?.statusCode ?? response.status,
        errorData?.message || response.statusText || "An unexpected error occurred.",
        errorData?.errors
        );
    }

    if (response.status === 204 || !rawText) {
        return undefined as T;
    }

    return JSON.parse(rawText) as T;
}