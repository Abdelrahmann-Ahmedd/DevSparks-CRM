import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
    clearAuthToken,
    registerUnauthorizedHandler,
    setAuthToken,
} from "../../Shared/Api/apiClient";
import { extractRolesFromToken } from "../../Shared/Utils/jwt";
import type { LoginRequest, UserDto, UserRole } from "../../Types/auth";
import { loginUser } from "./authService";

interface AuthState {
    user: UserDto | null;
    roles: UserRole[];
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    logout: () => void;
    hasRole: (allowedRoles: UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
        user: null,
        roles: [],
        isAuthenticated: false,
        isLoading: false,

        login: async (credentials) => {
            set({ isLoading: true });
            try {
            const userData = await loginUser(credentials);
            const extractedRoles = extractRolesFromToken(userData.token);
            setAuthToken(userData.token);
            set({
                user: userData,
                roles: extractedRoles,
                isAuthenticated: true,
                isLoading: false,
            });
            } catch (error) {
            set({ isLoading: false });
            throw error;
            }
        },

        logout: () => {
            clearAuthToken();
            set({
            user: null,
            roles: [],
            isAuthenticated: false,
            });
        },

        hasRole: (allowedRoles) => {
            const currentRoles = get().roles;
            return allowedRoles.some((role) => currentRoles.includes(role));
        },
        }),
        {
        name: "devsparks-auth-storage",
        partialize: (state) => ({
            user: state.user,
            roles: state.roles,
            isAuthenticated: state.isAuthenticated,
        }),
        }
    )
);

registerUnauthorizedHandler(() => {
    useAuthStore.getState().logout();
});