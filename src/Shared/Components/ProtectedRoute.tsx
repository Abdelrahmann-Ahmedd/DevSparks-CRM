import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../../Features/Auth/useAuthStore";
import { isTokenExpired } from "../Utils/jwt";
import type { UserRole } from "../../Types/auth";

interface ProtectedRouteProps {
    allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const token = useAuthStore((state) => state.user?.token);
    const hasRole = useAuthStore((state) => state.hasRole);
    const logout = useAuthStore((state) => state.logout);
    const location = useLocation();

    const expired = isAuthenticated && isTokenExpired(token);

    useEffect(() => {
        if (expired) {
        logout();
        }
    }, [expired, logout]);

    if (!isAuthenticated || expired) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && allowedRoles.length > 0 && !hasRole(allowedRoles)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}

export function GuestRoute() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const token = useAuthStore((state) => state.user?.token);
    const logout = useAuthStore((state) => state.logout);

    const expired = isAuthenticated && isTokenExpired(token);

    useEffect(() => {
        if (expired) {
        logout();
        }
    }, [expired, logout]);

    if (isAuthenticated && !expired) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}