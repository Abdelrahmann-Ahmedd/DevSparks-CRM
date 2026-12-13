import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { ApiClientError } from "../../Shared/Api/apiClient";
import { useI18n } from "../../Shared/I18n/translations";
import type { LostReasonDto } from "../../Types/lostReason";
import {
  lostReasonSchema,
  type LostReasonFormValues,
} from "./lostReasonSchema";
import { useCreateLostReason, useUpdateLostReason } from "./useLostReasons";

interface LostReasonFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingLostReason: LostReasonDto | null;
}

export function LostReasonFormModal({
  isOpen,
  onClose,
  editingLostReason,
}: LostReasonFormModalProps) {
  const { lang } = useI18n();
  const createMutation = useCreateLostReason();
  const updateMutation = useUpdateLostReason();
  const [serverError, setServerError] = useState<string | null>(null);

  const isEditing = editingLostReason !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LostReasonFormValues>({
    resolver: zodResolver(lostReasonSchema),
    values: {
      name: editingLostReason?.name ?? "",
      isActive: editingLostReason?.isActive ?? true,
    },
  });

  if (!isOpen) return null;

  const labels = {
    ar: {
      editTitle: "تعديل سبب الفقد",
      createTitle: "إضافة سبب فقد جديد",
      nameLabel: "سبب الفقد",
      namePlaceholder: "مثال: No Response after Follow-ups",
      activeLabel: "السبب نشط (متاح عند تحويل العميل إلى Lost)",
      unexpectedError: "حدث خطأ غير متوقع أثناء حفظ سبب الفقد.",
      cancel: "إلغاء",
      saving: "جاري الحفظ...",
      save: "حفظ",
    },
    en: {
      editTitle: "Edit Lost Reason",
      createTitle: "Add New Lost Reason",
      nameLabel: "Lost Reason",
      namePlaceholder: "e.g. No Response after Follow-ups",
      activeLabel: "Active reason (available when marking a lead as Lost)",
      unexpectedError: "An unexpected error occurred while saving the lost reason.",
      cancel: "Cancel",
      saving: "Saving...",
      save: "Save",
    },
  }[lang];

  const onSubmit = async (values: LostReasonFormValues) => {
    setServerError(null);
    const payload = {
      name: values.name,
      isActive: values.isActive,
    };

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({
          id: editingLostReason.id,
          payload,
        });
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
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
              htmlFor="lost-reason-name"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {labels.nameLabel}
            </label>
            <input
              id="lost-reason-name"
              type="text"
              placeholder={labels.namePlaceholder}
              {...register("name")}
              onChange={(e) => {
                register("name").onChange(e);
                if (serverError) setServerError(null);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <input
              id="lost-reason-active"
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
            />
            <label
              htmlFor="lost-reason-active"
              className="text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {labels.activeLabel}
            </label>
          </div>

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