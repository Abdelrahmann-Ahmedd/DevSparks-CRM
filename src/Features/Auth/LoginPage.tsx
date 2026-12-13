import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiClientError } from "../../Shared/Api/apiClient";
import { loginSchema, type LoginFormValues } from "./authSchema";
import { useAuthStore } from "./useAuthStore";

export function LoginPage() {
    const login = useAuthStore((state) => state.login);
    const isLoading = useAuthStore((state) => state.isLoading);
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    const [serverError, setServerError] = useState<string | null>(null);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
        email: "",
        password: "",
        },
    });

    const onSubmit = async (data: LoginFormValues) => {
        setServerError(null);
        setValidationErrors([]);

        try {
        await login(data);
        } catch (error) {
        if (error instanceof ApiClientError) {
            setServerError(error.message);
            if (error.errors?.length) {
            setValidationErrors(error.errors);
            }
        } else {
            setServerError("حدث خطأ غير متوقع أثناء تسجيل الدخول.");
        }
        }
    };

    if (user) {
        return (
        <div
            dir="rtl"
            className="flex min-h-screen items-center justify-center bg-slate-50 px-4"
        >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
                ✓
                </span>
                <div>
                <h2 className="text-xl font-bold text-slate-900">
                    تم تسجيل الدخول بنجاح
                </h2>
                <p className="text-sm text-slate-500">مرحباً بك في DevSparks CRM</p>
                </div>
            </div>

            <div className="mb-6 space-y-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <p>
                <span className="font-semibold text-slate-900">الاسم: </span>
                {user.displayName}
                </p>
                <p>
                <span className="font-semibold text-slate-900">
                    البريد الإلكتروني:{" "}
                </span>
                {user.email}
                </p>
            </div>

            <button
                type="button"
                onClick={logout}
                className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
                تسجيل الخروج
            </button>
            </div>
        </div>
        );
    }

    return (
        <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-slate-50 px-4"
        >
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-slate-900">DevSparks CRM</h1>
            <p className="mt-1 text-sm text-slate-500">
                سجل الدخول للمتابعة إلى لوحة التحكم
            </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
                <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                البريد الإلكتروني
                </label>
                <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@devsparks.com"
                {...register("email")}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 outline-none transition ${
                    errors.email
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                    : "border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                }`}
                />
                {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.email.message}
                </p>
                )}
            </div>

            <div>
                <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                كلمة المرور
                </label>
                <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register("password")}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 outline-none transition ${
                    errors.password
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                    : "border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                }`}
                />
                {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.password.message}
                </p>
                )}
            </div>

            {serverError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p className="font-medium">{serverError}</p>
                {validationErrors.length > 0 && (
                    <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-xs">
                    {validationErrors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                    ))}
                    </ul>
                )}
                </div>
            )}

            <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </button>
            </form>
        </div>
        </div>
    );
}