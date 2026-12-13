import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useDebounce } from "../../Shared/Hooks/useDebounce";
import { useI18n } from "../../Shared/I18n/translations";
import type { CallLogDto } from "../../Types/callLog";
import { useAuthStore } from "../Auth/useAuthStore";
import { useLeads } from "../Leads/useLeads";
import { CallLogFormModal } from "./CallLogFormModal";
import { useCallLogs, useDeleteCallLog } from "./useCallLogs";

const PAGE_SIZE = 5;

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

export function CallLogsPage() {
  const { lang, isRtl } = useI18n();
  const hasRole = useAuthStore((state) => state.hasRole);
  const canDelete = hasRole(["SalesManager"]);

  const [pageIndex, setPageIndex] = useState(1);
  const [search, setSearch] = useState("");
  const [leadFilter, setLeadFilter] = useState<string>("");
  const [sort, setSort] = useState<string>("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCallLog, setEditingCallLog] = useState<CallLogDto | null>(
    null
  );

  const debouncedSearch = useDebounce(search, 350);

  const { data: leadsData } = useLeads({ pageIndex: 1, pageSize: 10 });
  const leads = leadsData?.data ?? [];

  const { data, isLoading, isError, error, isFetching } = useCallLogs({
    pageIndex,
    pageSize: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    leadId: leadFilter ? Number(leadFilter) : undefined,
    sort: sort || undefined,
  });

  const deleteMutation = useDeleteCallLog();

  const labels = {
    ar: {
      title: "سجل المكالمات والمتابعات (Call Logs)",
      subtitle:
        "متابعة المكالمات المسجلة للعملاء المحتملين ونتائج التواصل ومواعيد الخطوات التالية",
      addCallLog: "+ تسجيل مكالمة",
      searchPlaceholder: "بحث في سجل المكالمات...",
      allLeads: "كل العملاء المحتملين",
      defaultSort: "الترتيب الافتراضي",
      newest: "الأحدث أولاً",
      oldest: "الأقدم أولاً",
      loading: "جاري تحميل سجل المكالمات...",
      loadError: "حدث خطأ أثناء تحميل سجل المكالمات.",
      empty: "لا توجد مكالمات مطابقة للبحث أو الفلتر الحالي.",
      colLead: "العميل المحتمل",
      colOutcome: "النتيجة / الملاحظات",
      colDates: "تاريخ المكالمة / الخطوة التالية",
      colActions: "الإجراءات",
      callDate: "المكالمة:",
      nextAction: "الخطوة التالية:",
      edit: "تعديل",
      delete: "حذف",
      confirmDelete: (outcome: string) =>
        `هل أنت متأكد من حذف سجل المكالمة "${outcome}"؟`,
      totalRecords: "إجمالي السجلات:",
      updating: "(جاري التحديث...)",
      prev: "السابق",
      next: "التالي",
      pageOf: (current: number, total: number) =>
        `صفحة ${current} من ${total}`,
    },
    en: {
      title: "Call Logs",
      subtitle:
        "Track logged calls, outcomes, notes, and next action dates across leads",
      addCallLog: "+ Log Call",
      searchPlaceholder: "Search call logs...",
      allLeads: "All Leads",
      defaultSort: "Default Sort",
      newest: "Newest First",
      oldest: "Oldest First",
      loading: "Loading call logs...",
      loadError: "Failed to load call logs.",
      empty: "No call logs match your search or filter.",
      colLead: "Lead",
      colOutcome: "Outcome / Notes",
      colDates: "Call / Next Action",
      colActions: "Actions",
      callDate: "Call:",
      nextAction: "Next:",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: (outcome: string) =>
        `Are you sure you want to delete call log "${outcome}"?`,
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
  const callLogs = data?.data ?? [];
  const dateLocale = lang === "ar" ? "ar-EG" : "en-GB";

  const resolveLeadLabel = (log: CallLogDto) => {
    if (log.leadName) return log.leadName;
    const found = leads.find((l) => l.id === log.leadId);
    return found ? found.fullName : `Lead #${log.leadId}`;
  };

  const handleOpenCreate = () => {
    setEditingCallLog(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (log: CallLogDto) => {
    setEditingCallLog(log);
    setIsModalOpen(true);
  };

  const handleDelete = (log: CallLogDto) => {
    if (!canDelete) return;
    if (window.confirm(labels.confirmDelete(log.outcome))) {
      deleteMutation.mutate(log.id);
    }
  };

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
          <span>{labels.addCallLog}</span>
        </button>
      </div>

      {/* شريط البحث والفلترة */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4">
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
          value={leadFilter}
          onChange={(e) => {
            setLeadFilter(e.target.value);
            setPageIndex(1);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">{labels.allLeads}</option>
          {leads.map((lead) => (
            <option key={lead.id} value={String(lead.id)}>
              {lead.fullName}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPageIndex(1);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">{labels.defaultSort}</option>
          <option value="callDesc">{labels.newest}</option>
          <option value="callAsc">{labels.oldest}</option>
        </select>
      </div>

      {/* جدول سجل المكالمات */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {labels.loading}
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-sm text-rose-600 dark:text-rose-400">
            {error instanceof Error ? error.message : labels.loadError}
          </div>
        ) : callLogs.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {labels.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5 text-start">{labels.colLead}</th>
                  <th className="px-4 py-3.5 text-start">
                    {labels.colOutcome}
                  </th>
                  <th className="px-4 py-3.5 text-start">{labels.colDates}</th>
                  <th className="px-4 py-3.5 text-end">{labels.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {callLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {resolveLeadLabel(log)}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {log.outcome}
                      </span>
                      {log.notes && (
                        <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
                          {log.notes}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      <div>
                        {labels.callDate}{" "}
                        {formatDate(log.callDate ?? log.createdAt, dateLocale)}
                      </div>
                      <div className="mt-0.5 font-medium text-emerald-700 dark:text-emerald-400">
                        {labels.nextAction}{" "}
                        {formatDate(log.nextActionDate, dateLocale)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-end">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(log)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{labels.edit}</span>
                        </button>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(log)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{labels.delete}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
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

      <CallLogFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingCallLog={editingCallLog}
      />
    </div>
  );
}