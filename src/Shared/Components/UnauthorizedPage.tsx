import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../I18n/translations";

export function UnauthorizedPage() {
    const { t } = useI18n();

    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
            <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.unauthorizedTitle}
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {t.unauthorizedDesc}
        </p>
        <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
            {t.backToDashboard}
        </Link>
        </div>
    );
}