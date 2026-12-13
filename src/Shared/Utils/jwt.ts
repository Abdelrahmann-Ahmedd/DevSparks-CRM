import type { UserRole } from "../../Types/auth";

const DOTNET_ROLE_CLAIM =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

function decodeBase64Url(base64Url: string): string {
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        "="
    );
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

function parseJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;

        return JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
    } catch {
        return null;
    }
}

export function extractRolesFromToken(token: string): UserRole[] {
    const payload = parseJwtPayload(token);
    if (!payload) return [];

    const rawRole = payload[DOTNET_ROLE_CLAIM] ?? payload.role ?? payload.roles;

    if (Array.isArray(rawRole)) {
        return rawRole.filter((r): r is UserRole => typeof r === "string");
    }

    if (typeof rawRole === "string" && rawRole.length > 0) {
        return [rawRole];
    }

    return [];
}

export function isTokenExpired(token: string | null | undefined, skewSeconds = 10): boolean {
    if (!token) return true;

    const payload = parseJwtPayload(token);
    if (!payload || typeof payload.exp !== "number") {
        return true;
    }

    const nowInSeconds = Math.floor(Date.now() / 1000);
    return payload.exp <= nowInSeconds + skewSeconds;
}