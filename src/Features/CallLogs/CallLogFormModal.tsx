import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { ApiClientError } from "../../Shared/Api/apiClient";
import { useI18n } from "../../Shared/I18n/translations";
import type { CallLogDto } from "../../Types/callLog";
import { useLeads } from "../Leads/useLeads";
import { callLogSchema, type CallLogFormValues } from "./callLogSchema";
import { useCreateCallLog, useUpdateCallLog } from "./useCallLogs";

interface CallLogFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCallLog: CallLogDto | null;
  defaultLeadId?: number;
}

function toDateInputValue(isoString?: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function CallLogFormModal({
  isOpen,
  onClose,
  editingCallLog,
  defaultLeadId,
}: CallLogFormModalProps) {
  const { lang } = useI18n();
  const createMutation = useCreateCallLog();
  const updateMutation = useUpdateCallLog();
  const [serverError, setServerError] = useState<string | null>(null);

  const { data: leadsData } = useLeads({ pageIndex: 1, pageSize: 10 });
  const leads = leadsData?.data ?? [];

  const isEditing = editingCallLog !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const initialLeadId =
    editingCallLog?.leadId ?? defaultLeadId ?? leads[0]?.id ?? 0;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CallLogFormValues>({
    resolver: zodResolver(callLogSchema),
    values: {
      leadId: initialLeadId ? String(initialLeadId) : "",
      outcome: editingCallLog?.outcome ?? "",
      notes: editingCallLog?.notes ?? "",
      callDate:
        toDateInputValue(editingCallLog?.callDate) ||
        new Date().toISOString().slice(0, 10),
      nextActionDate: toDateInputValue(editingCallLog?.nextActionDate),
    },
  });

  if (!isOpen) return null;

  const labels = {
    ar: {
      editTitle: "تعديل سجل مكالمة",
      createTitle: "تسجيل مكالمة جديدة",
      lead: "العميل المحتمل (Lead)",
      chooseLead: "اختر العميل المحتمل",
      outcome: "نتيجة المكالمة (Outcome)",
      outcomePlaceholder: "مثال: تم الرد / مهتم / لا يرد / متابعة",
      callDate: "تاريخ المكالمة",
      nextActionDate: "موعد الخطوة التالية (Next Action Date)",
      notes: "ملاحظات المكالمة",
      notesPlaceholder: "ملخص المكالمة أو تفاصيل المتابعة...",
      unexpectedError: "حدث خطأ غير متوقع أثناء حفظ سجل المكالمة.",
      cancel: "إلغاء",
      saving: "جاري الحفظ...",
      save: "حفظ",
    },
    en: {
      editTitle: "Edit Call Log",
      createTitle: "Log New Call",
      lead: "Lead",
      chooseLead: "Select lead",
      outcome: "Call Outcome",
      outcomePlaceholder: "e.g. Connected / Interested / No Answer / Follow-up",
      callDate: "Call Date",
      nextActionDate: "Next Action Date",
      notes: "Call Notes",
      notesPlaceholder: "Summary of the call or next steps...",
      unexpectedError: "An unexpected error occurred while saving the call log.",
      cancel: "Cancel",
      saving: "Saving...",
      save: "Save",
    },
  }[lang];

  const onSubmit = async (values: CallLogFormValues) => {
    setServerError(null);

    const payload = {
      leadId: Number(values.leadId),
      outcome: values.outcome.trim(),
      notes: values.notes?.trim() || undefined,
      callDate: values.callDate
        ? new Date(values.callDate).toISOString()
        : undefined,
      nextActionDate: values.nextActionDate
        ? new Date(values.nextActionDate).toISOString()
        : null,
    };

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: editingCallLog.id, payload });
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
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {labels.lead}
            </label>
            <select
              {...register("leadId")}
              disabled={isEditing}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="">{labels.chooseLead}</option>
              {leads.map((lead) => (
                <option key={lead.id} value={String(lead.id)}>
                  {lead.fullName} ({lead.phone})
                </option>
              ))}
            </select>
            {errors.leadId && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.leadId.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {labels.outcome}
            </label>
            <input
              type="text"
              placeholder={labels.outcomePlaceholder}
              {...register("outcome")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.outcome && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.outcome.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.callDate}
              </label>
              <input
                type="date"
                {...register("callDate")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.nextActionDate}
              </label>
              <input
                type="date"
                {...register("nextActionDate")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {labels.notes}
            </label>
            <textarea
              rows={3}
              placeholder={labels.notesPlaceholder}
              {...register("notes")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.notes && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.notes.message}
              </p>
            )}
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