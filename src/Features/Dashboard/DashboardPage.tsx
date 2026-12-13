import { useAuthStore } from "../Auth/useAuthStore";
import { useI18n } from "../../Shared/I18n/translations";

export function DashboardPage() {
    const { t } = useI18n();
    const user = useAuthStore((state) => state.user);
    const roles = useAuthStore((state) => state.roles);

    return (
        <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.dashboard}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {user?.displayName} — {roles.join(", ") || "Salesperson"}
            </p>
        </div>
        </div>
    );
}