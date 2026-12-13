import {
    ChevronDown,
    Globe,
    LogOut,
    Menu,
    Moon,
    Shield,
    Sun,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "../../Features/Auth/useAuthStore";
import { useI18n } from "../I18n/translations";
import { useUiStore } from "../Store/useUiStore";

function getInitials(name?: string): string {
    if (!name) return "DS";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Navbar() {
    const { t, isRtl } = useI18n();
    const user = useAuthStore((state) => state.user);
    const roles = useAuthStore((state) => state.roles);
    const logout = useAuthStore((state) => state.logout);

    const theme = useUiStore((state) => state.theme);
    const toggleTheme = useUiStore((state) => state.toggleTheme);
    const toggleLang = useUiStore((state) => state.toggleLang);
    const setMobileOpen = useUiStore((state) => state.setMobileSidebarOpen);

    const [menuOpen, setMenuOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
        if (
            dropdownRef.current &&
            !dropdownRef.current.contains(event.target as Node)
        ) {
            setMenuOpen(false);
        }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const primaryRole = roles[0] ?? "Salesperson";
    const roleLabel =
    primaryRole === "SalesManager" ? t.roleSalesManager : t.roleSalesperson;

    const dropdownAlignClass = isRtl ? "left-0" : "right-0";

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
        <div className="flex items-center gap-3">
            <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Open sidebar"
            >
            <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 sm:text-base">
            {t.brandName}
            </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
            <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
            <Globe className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>{isRtl ? t.switchToEn : t.switchToAr}</span>
            </button>

            <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label={theme === "dark" ? t.lightMode : t.darkMode}
            title={theme === "dark" ? t.lightMode : t.darkMode}
            >
            {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
            ) : (
                <Moon className="h-4 w-4 text-slate-600" />
            )}
            </button>

            <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 px-2.5 text-start transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:bg-slate-800"
            >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                {getInitials(user?.displayName)}
                </div>
                <div className="hidden md:block">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {user?.displayName || "User"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {roleLabel}
                </p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </button>

            {menuOpen && (
                <div
                className={`absolute mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900 ${dropdownAlignClass}`}
                >
                <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.displayName}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user?.email}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    <Shield className="h-3 w-3" />
                    <span>{primaryRole}</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                    setMenuOpen(false);
                    logout();
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                    <LogOut className="h-4 w-4" />
                    <span>{t.logout}</span>
                </button>
                </div>
            )}
            </div>
        </div>
        </header>
    );
}