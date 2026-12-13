import {
    GitBranch,
    LayoutDashboard,
    PhoneCall,
    ShieldCheck,
    ListCheck,
    Sparkles,
    Bookmark,
    AlertCircle,
    Users,
    X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { NAV_ITEMS, type NavIconName } from "../../Config/navigation";
import { useAuthStore } from "../../Features/Auth/useAuthStore";
import { useI18n } from "../I18n/translations";
import { useUiStore } from "../Store/useUiStore";

function renderNavIcon(icon: NavIconName) {
    switch (icon) {
        case "layout-dashboard":
        return <LayoutDashboard className="h-5 w-5 shrink-0" />;
        case "users":
        return <Users className="h-5 w-5 shrink-0" />;
        case "phone-call":
        return <PhoneCall className="h-5 w-5 shrink-0" />;
        case "git-branch":
        return <GitBranch className="h-5 w-5 shrink-0" />;
        case "list-checks":
        return <ListCheck className="h-5 w-5 shrink-0" />;
        case "shield-check":
        return <ShieldCheck className="h-5 w-5 shrink-0" />;
        case "bookmark": 
        return <Bookmark className="h-5 w-5 shrink-0"/>;
        case "alert-circle": 
        return <AlertCircle className="h-5 w-5 shrink-0"/>;
        default:
        return null;
    }
    }

export function Sidebar() {
    const { t, isRtl } = useI18n();
    const hasRole = useAuthStore((state) => state.hasRole);
    const isMobileOpen = useUiStore((state) => state.isMobileSidebarOpen);
    const setMobileOpen = useUiStore((state) => state.setMobileSidebarOpen);

    const visibleItems = NAV_ITEMS.filter(
        (item) => !item.allowedRoles || item.allowedRoles.length === 0 || hasRole(item.allowedRoles)
    );

    const mobileClosedTransform = isRtl ? "translate-x-full" : "-translate-x-full";
    const mobilePositionClass = isRtl ? "right-0 border-l" : "left-0 border-r";
    const desktopBorderClass = isRtl ? "lg:border-l" : "lg:border-r";

    return (
        <>
        {isMobileOpen && (
            <div
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            />
        )}

        <aside
            className={`fixed top-0 bottom-0 z-50 flex w-72 flex-col bg-white text-slate-900 border-slate-200 transition-transform duration-200 ease-out dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 lg:static lg:translate-x-0 ${mobilePositionClass} ${desktopBorderClass} ${
            isMobileOpen ? "translate-x-0" : mobileClosedTransform
            }`}
        >
            <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                <Sparkles className="h-5 w-5" />
                </div>
                <span className="text-base font-bold tracking-tight">
                {t.brandName}
                </span>
            </div>

            <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
                aria-label="Close sidebar"
            >
                <X className="h-5 w-5" />
            </button>
            </div>

            <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
            {visibleItems.map((item) => (
                <NavLink
                key={item.id}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    }`
                }
                >
                {renderNavIcon(item.icon)}
                <span>{[item.labelKey]}</span>
                </NavLink>
            ))}
            </nav>
        </aside>
        </>
    );
}