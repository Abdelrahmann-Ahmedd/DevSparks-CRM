import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../Auth/useAuthStore";
import { useLostReasons } from "../LostReasons/useLostReasons";
import { useSalespersons } from "../Salespersons/useSalespersons";
import { useStatuses } from "../Status/useStatuses";
import { useSources } from "../Sources/useSources";
import { useDebounce } from "../../Shared/Hooks/useDebounce";
import { useI18n } from "../../Shared/I18n/translations";
import type { LeadDto } from "../../Types/lead";
import { LeadFormModal } from "./LeadFormModal";
import { useDeleteLead, useLeads } from "./useLeads";

const PAGE_SIZE = 5;

interface DraftFilters {
  sourceId: string;
  statusId: string;
  lostReasonId: string;
  assignedToUserId: string;
  campaignName: string;
  overdueOnly: boolean;
  fromDate: string;
  toDate: string;
  sort: string;
}

const EMPTY_FILTERS: DraftFilters = {
  sourceId: "",
  statusId: "",
  lostReasonId: "",
  assignedToUserId: "",
  campaignName: "",
  overdueOnly: false,
  fromDate: "",
  toDate: "",
  sort: "",
};

function formatDate(value?: string | null, locale = "en-GB") {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function LeadsPage() {
  const { lang, isRtl } = useI18n();
  const hasRole = useAuthStore((state) => state.hasRole);
  const isSalesManager = hasRole(["SalesManager"]);
  const canDelete = isSalesManager;

  const [pageIndex, setPageIndex] = useState(1);
  const [search, setSearch] = useState("");
  const [draftFilters, setDraftFilters] = useState<DraftFilters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<DraftFilters>(EMPTY_FILTERS);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadDto | null>(null);

  const debouncedSearch = useDebounce(search, 400);

  const { data: sourcesData } = useSources({ pageIndex: 1, pageSize: 10 });
  const { data: statusesData } = useStatuses({ pageIndex: 1, pageSize: 10 });
  const { data: lostReasonsData } = useLostReasons({
    pageIndex: 1,
    pageSize: 10,
  });
  const { data: salespersons = [] } = useSalespersons(false);

  const sources = sourcesData?.data ?? [];
  const statuses = statusesData?.data ?? [];
  const lostReasons = lostReasonsData?.data ?? [];

  const { data, isLoading, isError, error, isFetching } = useLeads({
    pageIndex,
    pageSize: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    sort: appliedFilters.sort || undefined,
    sourceId: appliedFilters.sourceId
      ? Number(appliedFilters.sourceId)
      : undefined,
    statusId: appliedFilters.statusId
      ? Number(appliedFilters.statusId)
      : undefined,
    lostReasonId: appliedFilters.lostReasonId
      ? Number(appliedFilters.lostReasonId)
      : undefined,
    assignedToUserId: appliedFilters.assignedToUserId.trim() || undefined,
    campaignName: appliedFilters.campaignName.trim() || undefined,
    overdueOnly: appliedFilters.overdueOnly ? true : undefined,
    fromDate: appliedFilters.fromDate || undefined,
    toDate: appliedFilters.toDate || undefined,
  });

  const deleteMutation = useDeleteLead();

  const labels = {
    ar: {
      title: "العملاء المحتملون (Leads)",
      subtitle: "متابعة العملاء المحتملين ومراحل التواصل والاهتمامات",
      addLead: "+ إضافة عميل محتمل",
      applyFilters: "تطبيق الفلاتر (Apply)",
      resetFilters: "إعادة ضبط",
      searchPlaceholder: "بحث بالاسم أو الهاتف أو البريد أو الحملة...",
      allSources: "كل المصادر",
      allStatuses: "كل الحالات",
      allLostReasons: "كل أسباب الفقد",
      allAssignees: "كل المندوبين",
      campaignPlaceholder: "اسم الحملة (CampaignName)...",
      overdueOnly: "المتأخرة فقط (OverdueOnly)",
      fromDateLabel: "من تاريخ",
      toDateLabel: "إلى تاريخ",
      defaultSort: "الترتيب الافتراضي",
      newest: "الأحدث أولاً",
      oldest: "الأقدم أولاً",
      nameAsc: "الاسم (أ - ي)",
      nameDesc: "الاسم (ي - أ)",
      loading: "جاري تحميل العملاء المحتملين...",
      loadError: "حدث خطأ أثناء تحميل البيانات.",
      empty: "لا توجد نتائج مطابقة لبحثك أو الفلاتر الحالية.",
      colLead: "العميل / التواصل",
      colSource: "المصدر",
      colStatus: "الحالة / سبب الفقد",
      colInterests: "الاهتمامات",
      colAssignee: "المسؤول",
      colDates: "التواريخ",
      colActions: "الإجراءات",
      campaignPrefix: "حملة:",
      createdAt: "أُضيف:",
      updatedAt: "تحديث:",
      edit: "تعديل",
      delete: "حذف",
      confirmDelete: (name: string) =>
        `هل أنت متأكد من حذف العميل "${name}"؟`,
      totalRecords: "إجمالي السجلات:",
      updating: "(جاري التحديث...)",
      prev: "السابق",
      next: "التالي",
      pageOf: (current: number, total: number) =>
        `صفحة ${current} من ${total}`,
    },
    en: {
      title: "Leads",
      subtitle: "Track incoming leads, pipeline statuses, and course interests",
      addLead: "+ Add Lead",
      applyFilters: "Apply Filters",
      resetFilters: "Reset",
      searchPlaceholder: "Search by name, phone, email, or campaign...",
      allSources: "All Sources",
      allStatuses: "All Statuses",
      allLostReasons: "All Lost Reasons",
      allAssignees: "All Salespersons",
      campaignPlaceholder: "Campaign name...",
      overdueOnly: "Overdue only",
      fromDateLabel: "From Date",
      toDateLabel: "To Date",
      defaultSort: "Default Sort",
      newest: "Newest First",
      oldest: "Oldest First",
      nameAsc: "Name (A - Z)",
      nameDesc: "Name (Z - A)",
      loading: "Loading leads...",
      loadError: "Failed to load leads.",
      empty: "No leads match your current search or filters.",
      colLead: "Lead / Contact",
      colSource: "Source",
      colStatus: "Status / Lost Reason",
      colInterests: "Interests",
      colAssignee: "Assigned To",
      colDates: "Dates",
      colActions: "Actions",
      campaignPrefix: "Campaign:",
      createdAt: "Created:",
      updatedAt: "Updated:",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: (name: string) =>
        `Are you sure you want to delete lead "${name}"?`,
      totalRecords: "Total records:",
      updating: "(Updating...)",
      prev: "Previous",
      next: "Next",
      pageOf: (current: number, total: number) =>
        `Page ${current} of ${total}`,
    },
  }[lang];

  const totalCount = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const leads = data?.data ?? [];

  const handleApplyFilters = () => {
    setAppliedFilters({ ...draftFilters });
    setPageIndex(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setPageIndex(1);
  };

  const handleOpenCreate = () => {
    setEditingLead(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (lead: LeadDto) => {
    setEditingLead(lead);
    setIsModalOpen(true);
  };

  const handleDelete = (lead: LeadDto) => {
    if (!canDelete) return;
    if (window.confirm(labels.confirmDelete(lead.fullName))) {
      deleteMutation.mutate(lead.id);
    }
  };

  const resolveSourceName = (lead: LeadDto) =>
    lead.sourceName ??
    sources.find((s) => s.id === lead.sourceId)?.name ??
    `#${lead.sourceId}`;

  const resolveStatusName = (lead: LeadDto) =>
    lead.statusName ??
    statuses.find((st) => st.id === lead.statusId)?.name ??
    `#${lead.statusId}`;

  const resolveLostReasonName = (lead: LeadDto) => {
    if (lead.lostReasonName) return lead.lostReasonName;
    if (lead.lostReasonId) {
      return (
        lostReasons.find((lr) => lr.id === lead.lostReasonId)?.name ??
        `#${lead.lostReasonId}`
      );
    }
    return null;
  };

  const resolveAssigneeName = (lead: LeadDto) => {
    if (!lead.assignedToUserId) return "—";
    const targetId = lead.assignedToUserId.toLowerCase();
    const match = salespersons.find((p) => p.id.toLowerCase() === targetId);
    return match?.fullName ?? lead.assignedToUserId;
  };

  const dateLocale = lang === "ar" ? "ar-EG" : "en-GB";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            {labels.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {labels.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>{labels.addLead}</span>
        </button>
      </div>

      {/* شريط البحث والفلاتر مع زر Apply */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
                isRtl ? "right-3.5" : "left-3.5"
              }`}
            />
            <input
              type="text"
              placeholder={labels.searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPageIndex(1);
              }}
              className={`w-full rounded-xl border border-slate-300 bg-white py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white ${
                isRtl ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
              }`}
            />
          </div>

          <select
            value={draftFilters.sourceId}
            onChange={(e) =>
              setDraftFilters((prev) => ({ ...prev, sourceId: e.target.value }))
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">{labels.allSources}</option>
            {sources.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={draftFilters.statusId}
            onChange={(e) =>
              setDraftFilters((prev) => ({ ...prev, statusId: e.target.value }))
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">{labels.allStatuses}</option>
            {statuses.map((st) => (
              <option key={st.id} value={String(st.id)}>
                {st.name}
              </option>
            ))}
          </select>

          <select
            value={draftFilters.lostReasonId}
            onChange={(e) =>
              setDraftFilters((prev) => ({
                ...prev,
                lostReasonId: e.target.value,
              }))
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">{labels.allLostReasons}</option>
            {lostReasons.map((lr) => (
              <option key={lr.id} value={String(lr.id)}>
                {lr.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder={labels.campaignPlaceholder}
            value={draftFilters.campaignName}
            onChange={(e) =>
              setDraftFilters((prev) => ({
                ...prev,
                campaignName: e.target.value,
              }))
            }
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          {isSalesManager && (
            <select
              value={draftFilters.assignedToUserId}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  assignedToUserId: e.target.value,
                }))
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">{labels.allAssignees}</option>
              {salespersons.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.fullName}
                </option>
              ))}
            </select>
          )}

          <select
            value={draftFilters.sort}
            onChange={(e) =>
              setDraftFilters((prev) => ({ ...prev, sort: e.target.value }))
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">{labels.defaultSort}</option>
            <option value="newest">{labels.newest}</option>
            <option value="oldest">{labels.oldest}</option>
            <option value="nameAsc">{labels.nameAsc}</option>
            <option value="nameDesc">{labels.nameDesc}</option>
          </select>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {labels.fromDateLabel}
            </label>
            <input
              type="date"
              value={draftFilters.fromDate}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  fromDate: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {labels.toDateLabel}
            </label>
            <input
              type="date"
              value={draftFilters.toDate}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  toDate: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <label className="flex h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={draftFilters.overdueOnly}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  overdueOnly: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{labels.overdueOnly}</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyFilters}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Check className="h-4 w-4" />
              <span>{labels.applyFilters}</span>
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{labels.resetFilters}</span>
            </button>
          </div>
        </div>
      </div>

      {/* جدول العملاء المحتملين */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {labels.loading}
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-sm text-rose-600 dark:text-rose-400">
            {error instanceof Error ? error.message : labels.loadError}
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {labels.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5 text-start">{labels.colLead}</th>
                  <th className="px-4 py-3.5 text-start">{labels.colSource}</th>
                  <th className="px-4 py-3.5 text-start">{labels.colStatus}</th>
                  <th className="px-4 py-3.5 text-start">
                    {labels.colInterests}
                  </th>
                  {isSalesManager && (
                    <th className="px-4 py-3.5 text-start">
                      {labels.colAssignee}
                    </th>
                  )}
                  <th className="px-4 py-3.5 text-start">{labels.colDates}</th>
                  <th className="px-4 py-3.5 text-end">{labels.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leads.map((lead) => {
                  const lostReasonText = resolveLostReasonName(lead);
                  return (
                    <tr
                      key={lead.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {lead.fullName}
                        </div>
                        <div
                          dir="ltr"
                          className="mt-0.5 text-start text-xs text-slate-500 dark:text-slate-400"
                        >
                          {lead.phone}
                          {lead.email ? ` • ${lead.email}` : ""}
                        </div>
                        {lead.campaignName && (
                          <div className="mt-0.5 text-xs text-indigo-600 dark:text-indigo-400">
                            {labels.campaignPrefix} {lead.campaignName}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {resolveSourceName(lead)}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {resolveStatusName(lead)}
                        </span>
                        {lostReasonText && (
                          <div className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                            {lostReasonText}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        {lead.interests && lead.interests.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {lead.interests.map((interest) => (
                              <span
                                key={interest.id}
                                className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              >
                                {interest.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      {isSalesManager && (
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {resolveAssigneeName(lead)}
                        </td>
                      )}

                      <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                        <div>
                          {labels.createdAt}{" "}
                          {formatDate(lead.createdAt, dateLocale)}
                        </div>
                        <div className="mt-0.5">
                          {labels.updatedAt}{" "}
                          {formatDate(lead.updatedAt, dateLocale)}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-end">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(lead)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{labels.edit}</span>
                          </button>

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(lead)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>{labels.delete}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="text-slate-600 dark:text-slate-400">
          {labels.totalRecords}{" "}
          <span className="font-semibold text-slate-900 dark:text-white">
            {totalCount}
          </span>
          {isFetching && !isLoading && (
            <span className="mx-2 text-xs text-indigo-600 dark:text-indigo-400">
              {labels.updating}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pageIndex <= 1}
            onClick={() => setPageIndex((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {isRtl ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
            <span>{labels.prev}</span>
          </button>

          <span className="px-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            {labels.pageOf(pageIndex, totalPages)}
          </span>

          <button
            type="button"
            disabled={pageIndex >= totalPages}
            onClick={() => setPageIndex((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <span>{labels.next}</span>
            {isRtl ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <LeadFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingLead={editingLead}
      />
    </div>
  );
}