import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { z } from "zod";
import { ApiClientError } from "../../Shared/Api/apiClient";
import { useI18n } from "../../Shared/I18n/translations";
import type { SalespersonDto } from "../../Types/salesperson";
import {
  useRegisterSalesperson,
  useUpdateSalesperson,
} from "./useSalespersons";

const salespersonModalSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "الاسم الكامل مطلوب")
    .max(150, "الاسم يجب ألا يتجاوز 150 حرف"),
  email: z
    .string()
    .trim()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("البريد الإلكتروني غير صحيح")
    .max(150, "البريد الإلكتروني طويل جداً"),
  phoneNumber: z.string().trim().max(30).optional().or(z.literal("")),
  password: z.string().optional().or(z.literal("")),
  isActive: z.boolean(),
});

type SalespersonModalValues = z.infer<typeof salespersonModalSchema>;

interface SalespersonFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSalesperson: SalespersonDto | null;
}

export function SalespersonFormModal({
  isOpen,
  onClose,
  editingSalesperson,
}: SalespersonFormModalProps) {
  const { lang } = useI18n();
  const isEditing = editingSalesperson !== null;

  const createMutation = useRegisterSalesperson();
  const updateMutation = useUpdateSalesperson();
  const [serverError, setServerError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SalespersonModalValues>({
    resolver: zodResolver(salespersonModalSchema),
    values: {
      fullName: editingSalesperson?.fullName ?? "",
      email: editingSalesperson?.email ?? "",
      phoneNumber: editingSalesperson?.phoneNumber ?? "",
      password: "",
      isActive: editingSalesperson?.isActive ?? true,
    },
  });

  if (!isOpen) return null;

  const labels = {
    ar: {
      editTitle: "تعديل بيانات مندوب المبيعات",
      createTitle: "إضافة مندوب مبيعات جديد",
      fullName: "الاسم الكامل",
      fullNamePlaceholder: "مثال: سارة محمود",
      email: "البريد الإلكتروني",
      emailPlaceholder: "sara@devsparks.com",
      phoneNumber: isEditing ? "رقم الهاتف (اختياري)" : "رقم الهاتف",
      phonePlaceholder: "+201012345678",
      password: "كلمة المرور",
      passwordPlaceholder: "••••••••",
      isActive: "الحساب نشط (Active)",
      isActiveHint:
        "تعطيل الحساب يمنع تسجيل الدخول ويخفيه من قوائم الإسناد النشطة دون حذف السجل.",
      phoneRequired: "رقم الهاتف مطلوب",
      phoneInvalid: "صيغة رقم الهاتف غير صحيحة",
      passwordRequired: "كلمة المرور مطلوبة",
      passwordMin: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
      passwordUpper: "كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل (A-Z)",
      passwordLower: "كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل (a-z)",
      passwordDigit: "كلمة المرور يجب أن تحتوي على رقم واحد على الأقل (0-9)",
      passwordSpecial:
        "كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل (!@#$...)",
      unexpectedError: isEditing
        ? "حدث خطأ غير متوقع أثناء تحديث بيانات المندوب."
        : "حدث خطأ غير متوقع أثناء إضافة المندوب.",
      cancel: "إلغاء",
      saving: "جاري الحفظ...",
      save: "حفظ",
    },
    en: {
      editTitle: "Edit Salesperson",
      createTitle: "Add New Salesperson",
      fullName: "Full Name",
      fullNamePlaceholder: "e.g. Sara Mahmoud",
      email: "Email",
      emailPlaceholder: "sara@devsparks.com",
      phoneNumber: isEditing ? "Phone Number (optional)" : "Phone Number",
      phonePlaceholder: "+201012345678",
      password: "Password",
      passwordPlaceholder: "••••••••",
      isActive: "Active Account",
      isActiveHint:
        "Deactivating blocks sign-in and hides from active assignment lists without deleting history.",
      phoneRequired: "Phone number is required",
      phoneInvalid: "Invalid phone number format",
      passwordRequired: "Password is required",
      passwordMin: "Password must be at least 6 characters",
      passwordUpper: "Password must contain at least one uppercase letter (A-Z)",
      passwordLower: "Password must contain at least one lowercase letter (a-z)",
      passwordDigit: "Password must contain at least one number (0-9)",
      passwordSpecial:
        "Password must contain at least one special character (!@#$...)",
      unexpectedError: isEditing
        ? "An unexpected error occurred while updating salesperson."
        : "An unexpected error occurred while creating salesperson.",
      cancel: "Cancel",
      saving: "Saving...",
      save: "Save",
    },
  }[lang];

  const validateCreateFields = (values: SalespersonModalValues): boolean => {
    let valid = true;
    const phone = values.phoneNumber?.trim() ?? "";
    const password = values.password ?? "";

    if (!phone) {
      setError("phoneNumber", { type: "manual", message: labels.phoneRequired });
      valid = false;
    } else if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      setError("phoneNumber", { type: "manual", message: labels.phoneInvalid });
      valid = false;
    }

    if (!password) {
      setError("password", { type: "manual", message: labels.passwordRequired });
      valid = false;
    } else if (password.length < 6) {
      setError("password", { type: "manual", message: labels.passwordMin });
      valid = false;
    } else if (!/[A-Z]/.test(password)) {
      setError("password", { type: "manual", message: labels.passwordUpper });
      valid = false;
    } else if (!/[a-z]/.test(password)) {
      setError("password", { type: "manual", message: labels.passwordLower });
      valid = false;
    } else if (!/[0-9]/.test(password)) {
      setError("password", { type: "manual", message: labels.passwordDigit });
      valid = false;
    } else if (!/[^a-zA-Z0-9]/.test(password)) {
      setError("password", { type: "manual", message: labels.passwordSpecial });
      valid = false;
    }

    return valid;
  };

  const onSubmit = async (values: SalespersonModalValues) => {
    setServerError(null);
    setValidationErrors([]);

    if (!isEditing && !validateCreateFields(values)) {
      return;
    }

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({
          id: editingSalesperson.id,
          payload: {
            fullName: values.fullName.trim(),
            email: values.email.trim(),
            phoneNumber: values.phoneNumber?.trim() || null,
            isActive: values.isActive,
          },
        });
      } else {
        await createMutation.mutateAsync({
          displayName: values.fullName.trim(),
          email: values.email.trim(),
          phoneNumber: (values.phoneNumber ?? "").trim(),
          password: values.password ?? "",
        });
      }
      onClose();
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerError(error.message);
        if (error.errors?.length) {
          setValidationErrors(error.errors);
        }
      } else {
        setServerError(labels.unexpectedError);
      }
    }
  };

  const handleClose = () => {
    setServerError(null);
    setValidationErrors([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-xs">
      <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <h2 className="text-lg font-bold">
            {isEditing ? labels.editTitle : labels.createTitle}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={labels.cancel}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="salesperson-fullname"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {labels.fullName}
            </label>
            <input
              id="salesperson-fullname"
              type="text"
              placeholder={labels.fullNamePlaceholder}
              {...register("fullName")}
              onChange={(e) => {
                register("fullName").onChange(e);
                if (serverError) setServerError(null);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="salesperson-email"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {labels.email}
            </label>
            <input
              id="salesperson-email"
              type="email"
              dir="ltr"
              placeholder={labels.emailPlaceholder}
              {...register("email")}
              onChange={(e) => {
                register("email").onChange(e);
                if (serverError) setServerError(null);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="salesperson-phone"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {labels.phoneNumber}
            </label>
            <input
              id="salesperson-phone"
              type="text"
              dir="ltr"
              placeholder={labels.phonePlaceholder}
              {...register("phoneNumber")}
              onChange={(e) => {
                register("phoneNumber").onChange(e);
                if (serverError) setServerError(null);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>

          {!isEditing && (
            <div>
              <label
                htmlFor="salesperson-password"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {labels.password}
              </label>
              <input
                id="salesperson-password"
                type="password"
                dir="ltr"
                autoComplete="new-password"
                placeholder={labels.passwordPlaceholder}
                {...register("password")}
                onChange={(e) => {
                  register("password").onChange(e);
                  if (serverError) setServerError(null);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.password.message}
                </p>
              )}
            </div>
          )}

          {isEditing && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  {...register("isActive")}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>{labels.isActive}</span>
              </label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {labels.isActiveHint}
              </p>
            </div>
          )}

          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              <p>{serverError}</p>
              {validationErrors.length > 0 && (
                <ul className="mt-1.5 list-inside list-disc space-y-0.5">
                  {validationErrors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {labels.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting ? labels.saving : labels.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}