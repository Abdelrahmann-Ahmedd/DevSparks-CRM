import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { ApiClientError } from "../../Shared/Api/apiClient";
import { useI18n } from "../../Shared/I18n/translations";
import {
  normalizeStatusCategory,
  toStatusCategoryNumber,
  type StatusDto,
} from "../../Types/status";
import { useCreateStatus, useUpdateStatus } from "./useStatuses";

const statusSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "اسم الحالة مطلوب")
    .max(100, "اسم الحالة يجب ألا يتجاوز 100 حرف"),
  category: z.enum(["Open", "Won", "Lost"]),
  isActive: z.boolean(),
});

export type StatusFormValues = z.infer<typeof statusSchema>;

interface StatusFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingStatus: StatusDto | null;
}

export function StatusFormModal({
  isOpen,
  onClose,
  editingStatus,
}: StatusFormModalProps) {
  const { lang } = useI18n();
  const createMutation = useCreateStatus();
  const updateMutation = useUpdateStatus();
  const [serverError, setServerError] = useState<string | null>(null);

  const isEditing = editingStatus !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StatusFormValues>({
    resolver: zodResolver(statusSchema),
    values: {
      name: editingStatus?.name ?? "",
      category: editingStatus
        ? normalizeStatusCategory(editingStatus.category)
        : "Open",
      isActive: editingStatus?.isActive ?? true,
    },
  });

  if (!isOpen) return null;

  const labels = {
    ar: {
      editTitle: "تعديل حالة العميل",
      createTitle: "إضافة حالة جديدة",
      name: "اسم الحالة",
      namePlaceholder: "مثال: New / Interested / Paid / Lost",
      category: "تصنيف الحالة في الـ Pipeline (Category)",
      open: "Open (مفتوحة للمتابعة)",
      won: "Won (تم التحويل / مدفوع)",
      lost: "Lost (مفقودة / يتطلب سبب فقد)",
      isActive: "الحالة نشطة (Active)",
      unexpectedError: "حدث خطأ غير متوقع أثناء حفظ الحالة.",
      cancel: "إلغاء",
      saving: "جاري الحفظ...",
      save: "حفظ",
    },
    en: {
      editTitle: "Edit Status",
      createTitle: "Add Status",
      name: "Status Name",
      namePlaceholder: "e.g. New / Interested / Paid / Lost",
      category: "Pipeline Category",
      open: "Open (Active pipeline)",
      won: "Won (Converted / Paid)",
      lost: "Lost (Requires lost reason)",
      isActive: "Active Status",
      unexpectedError: "An unexpected error occurred while saving the status.",
      cancel: "Cancel",
      saving: "Saving...",
      save: "Save",
    },
  }[lang];

  const onSubmit = async (values: StatusFormValues) => {
    setServerError(null);

    const payload = {
    name: values.name.trim(),
    category: toStatusCategoryNumber(values.category),
    isActive: values.isActive,
    };

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: editingStatus.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerError(error.message);
      } else {
        setServerError(labels.unexpectedError);
      }
    }
  };

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-xs">
      <div className="my-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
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
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {labels.name}
            </label>
            <input
              type="text"
              placeholder={labels.namePlaceholder}
              {...register("name")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {labels.category}
            </label>
            <select
              {...register("category")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="Open">{labels.open}</option>
              <option value="Won">{labels.won}</option>
              <option value="Lost">{labels.lost}</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.category.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{labels.isActive}</span>
          </label>

          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {serverError}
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