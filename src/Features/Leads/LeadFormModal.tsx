import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { ApiClientError } from "../../Shared/Api/apiClient";
import { useI18n } from "../../Shared/I18n/translations";
import type { LeadDto } from "../../Types/lead";
import { normalizeStatusCategory, type StatusCategory } from "../../Types/status";
import { useAuthStore } from "../Auth/useAuthStore";
import { useInterests } from "../Interests/useInterests";
import { useLostReasons } from "../LostReasons/useLostReasons";
import { useSalespersons } from "../Salespersons/useSalespersons";
import { useSources } from "../Sources/useSources";
import { useStatuses } from "../Status/useStatuses";
import { leadSchema, type LeadFormValues } from "./leadSchema";
import { useCreateLead, useUpdateLead } from "./useLeads";

interface LeadFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingLead: LeadDto | null;
}

function toDateInputValue(isoString?: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function LeadFormModal({
  isOpen,
  onClose,
  editingLead,
}: LeadFormModalProps) {
  const { lang } = useI18n();
  const hasRole = useAuthStore((state) => state.hasRole);
  const isSalesManager = hasRole(["SalesManager"]);

  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();
  const [serverError, setServerError] = useState<string | null>(null);

  const { data: sourcesData } = useSources({
    pageIndex: 1,
    pageSize: 10,
    isActive: true,
  });
  const { data: statusesData } = useStatuses({
    pageIndex: 1,
    pageSize: 10,
    isActive: true,
  });
  const { data: interestsData } = useInterests({
    pageIndex: 1,
    pageSize: 10,
    isActive: true,
  });
  const { data: lostReasonsData } = useLostReasons({
    pageIndex: 1,
    pageSize: 10,
    isActive: true,
  });
  const { data: salespersonsData } = useSalespersons(true);

  const sources = useMemo(() => sourcesData?.data ?? [], [sourcesData?.data]);
  const statuses = useMemo(
    () => statusesData?.data ?? [],
    [statusesData?.data]
  );
  const interests = useMemo(
    () => interestsData?.data ?? [],
    [interestsData?.data]
  );
  const lostReasons = useMemo(
    () => lostReasonsData?.data ?? [],
    [lostReasonsData?.data]
  );
  const salespersons = useMemo(
    () => salespersonsData ?? [],
    [salespersonsData]
  );

  const isEditing = editingLead !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const initialCategory: StatusCategory = useMemo(() => {
    const matchedStatus = statuses.find((s) => s.id === editingLead?.statusId);
    if (matchedStatus) {
      return normalizeStatusCategory(matchedStatus.category);
    }
    return normalizeStatusCategory(editingLead?.statusCategory);
  }, [editingLead, statuses]);

  const initialInterestIds = useMemo(() => {
    if (editingLead?.interestIds && editingLead.interestIds.length > 0) {
      return editingLead.interestIds;
    }
    return editingLead?.interests?.map((item) => item.id) ?? [];
  }, [editingLead]);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    values: {
      fullName: editingLead?.fullName ?? "",
      phone: editingLead?.phone ?? "",
      email: editingLead?.email ?? "",
      campaignName: editingLead?.campaignName ?? "",
      sourceId: editingLead?.sourceId ? String(editingLead.sourceId) : "",
      statusId: editingLead?.statusId ? String(editingLead.statusId) : "",
      statusCategory: initialCategory,
      lostReasonId:
        initialCategory === "Lost" && editingLead?.lostReasonId
          ? String(editingLead.lostReasonId)
          : "",
      assignedToUserId: editingLead?.assignedToUserId ?? "",
      nextActionDate: toDateInputValue(editingLead?.nextActionDate),
      notes: editingLead?.notes ?? "",
      interestIds: initialInterestIds,
    },
  });

  const [selectedInterestIds, setSelectedInterestIds] =
    useState<number[]>(initialInterestIds);
  const [currentCategory, setCurrentCategory] =
    useState<StatusCategory>(initialCategory);

  if (!isOpen) return null;

  const labels = {
    ar: {
      editTitle: "تعديل بيانات العميل المحتمل",
      createTitle: "إضافة عميل محتمل جديد",
      fullName: "الاسم الكامل",
      phone: "رقم الهاتف (مع كود الدولة مثل +20)",
      email: "البريد الإلكتروني",
      campaign: "اسم الحملة (Campaign)",
      source: "المصدر (Source)",
      chooseSource: "اختر المصدر",
      status: "الحالة (Status)",
      chooseStatus: "اختر الحالة",
      lostReason: "سبب الفقد (Lost Reason)",
      chooseLostReason: "اختر سبب الفقد",
      lostHint: "مطلوب لأن تصنيف الحالة الحالية هو Lost.",
      clearedHint: "سيتم تفريغ سبب الفقد تلقائياً لأن الحالة ليست Lost.",
      assignee: "مندوب المبيعات المسؤول",
      unassigned: "غير معيّن",
      nextAction: "موعد الخطوة التالية",
      interests: "الاهتمامات (Interests)",
      notes: "ملاحظات",
      unexpectedError: "حدث خطأ غير متوقع أثناء حفظ بيانات العميل.",
      cancel: "إلغاء",
      saving: "جاري الحفظ...",
      save: "حفظ",
    },
    en: {
      editTitle: "Edit Lead",
      createTitle: "Add New Lead",
      fullName: "Full Name",
      phone: "Phone (with country code e.g. +20)",
      email: "Email",
      campaign: "Campaign Name",
      source: "Source",
      chooseSource: "Select source",
      status: "Status",
      chooseStatus: "Select status",
      lostReason: "Lost Reason",
      chooseLostReason: "Select lost reason",
      lostHint: "Required because the selected status category is Lost.",
      clearedHint: "Lost reason is cleared automatically when status is not Lost.",
      assignee: "Assigned Salesperson",
      unassigned: "Unassigned",
      nextAction: "Next Action Date",
      interests: "Interests",
      notes: "Notes",
      unexpectedError: "An unexpected error occurred while saving the lead.",
      cancel: "Cancel",
      saving: "Saving...",
      save: "Save",
    },
  }[lang];

  const handleStatusChange = (nextStatusId: string) => {
    setValue("statusId", nextStatusId, { shouldValidate: true });
    const matched = statuses.find((s) => String(s.id) === nextStatusId);
    const nextCategory: StatusCategory = matched
      ? normalizeStatusCategory(matched.category)
      : "Open";

    setCurrentCategory(nextCategory);
    setValue("statusCategory", nextCategory, { shouldValidate: false });

    if (nextCategory !== "Lost") {
      setValue("lostReasonId", "", { shouldValidate: true });
    }
  };

  const toggleInterest = (id: number) => {
    const currentList = getValues("interestIds") ?? selectedInterestIds;
    const exists = currentList.includes(id);
    const updated = exists
      ? currentList.filter((item) => item !== id)
      : [...currentList, id];
    setSelectedInterestIds(updated);
    setValue("interestIds", updated, { shouldValidate: true });
  };

  const onSubmit = async (values: LeadFormValues) => {
    setServerError(null);

    const isLost = values.statusCategory === "Lost";

    const payload = {
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      email: values.email?.trim() || undefined,
      campaignName: values.campaignName?.trim() || undefined,
      sourceId: Number(values.sourceId),
      statusId: Number(values.statusId),
      lostReasonId:
        isLost && values.lostReasonId ? Number(values.lostReasonId) : null,
      assignedToUserId: isSalesManager
        ? values.assignedToUserId || null
        : undefined,
      nextActionDate: values.nextActionDate
        ? new Date(values.nextActionDate).toISOString()
        : null,
      notes: values.notes?.trim() || undefined,
      interestIds: values.interestIds,
    };

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: editingLead.id, payload });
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
      <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.fullName}
              </label>
              <input
                type="text"
                {...register("fullName")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.phone}
              </label>
              <input
                type="text"
                {...register("phone")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.phone && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.email}
              </label>
              <input
                type="email"
                {...register("email")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.campaign}
              </label>
              <input
                type="text"
                {...register("campaignName")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.source}
              </label>
              <select
                {...register("sourceId")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">{labels.chooseSource}</option>
                {sources.map((src) => (
                  <option key={src.id} value={String(src.id)}>
                    {src.name}
                  </option>
                ))}
              </select>
              {errors.sourceId && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.sourceId.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.status}
              </label>
              <select
                {...register("statusId", {
                  onChange: (e) => handleStatusChange(e.target.value),
                })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">{labels.chooseStatus}</option>
                {statuses.map((st) => (
                  <option key={st.id} value={String(st.id)}>
                    {st.name} ({normalizeStatusCategory(st.category)})
                  </option>
                ))}
              </select>
              {errors.statusId && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.statusId.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.lostReason}
              </label>
              <select
                {...register("lostReasonId")}
                disabled={currentCategory !== "Lost"}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">{labels.chooseLostReason}</option>
                {lostReasons.map((reason) => (
                  <option key={reason.id} value={String(reason.id)}>
                    {reason.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {currentCategory === "Lost"
                  ? labels.lostHint
                  : labels.clearedHint}
              </p>
              {errors.lostReasonId && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.lostReasonId.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.nextAction}
              </label>
              <input
                type="date"
                {...register("nextActionDate")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {isSalesManager && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.assignee}
              </label>
              <select
                {...register("assignedToUserId")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">{labels.unassigned}</option>
                {salespersons.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {interests.length > 0 && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {labels.interests}
              </label>
              <div className="flex flex-wrap gap-2">
                {interests.map((interest) => {
                  const active = selectedInterestIds.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => toggleInterest(interest.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {interest.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {labels.notes}
            </label>
            <textarea
              rows={2}
              {...register("notes")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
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