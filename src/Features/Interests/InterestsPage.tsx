import {
    ChevronLeft,
    ChevronRight,
    Pencil,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../Auth/useAuthStore";
import { useDebounce } from "../../Shared/Hooks/useDebounce";
import { useI18n } from "../../Shared/I18n/translations";
import type { InterestDto } from "../../Types/interest";
import { InterestFormModal } from "./InterestFormModal";
import {
  useDeleteInterest,
  useInterests,
  useUpdateInterest,
} from "./useInterests";

const PAGE_SIZE = 5;

export function InterestsPage() {
  const { lang, isRtl } = useI18n();
  const hasRole = useAuthStore((state) => state.hasRole);
  const canManage = hasRole(["SalesManager"]);

  const [pageIndex, setPageIndex] = useState(1);
  const [search, setSearch] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState<
    "all" | "true" | "false"
  >("all");
  const [sort, setSort] = useState<string>("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInterest, setEditingInterest] = useState<InterestDto | null>(
    null
  );

  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isError, error, isFetching } = useInterests({
    pageIndex,
    pageSize: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    sort: sort || undefined,
    isActive:
      isActiveFilter === "all" ? undefined : isActiveFilter === "true",
  });

  const updateMutation = useUpdateInterest();
  const deleteMutation = useDeleteInterest();

  const labels = {
    ar: {
      title: "الاهتمامات والكورسات (Interests)",
      subtitle: "إدارة البرامج والاهتمامات التدريبية للعملاء المحتملين",
      addInterest: "+ إضافة اهتمام جديد",
      searchPlaceholder: "بحث باسم الاهتمام...",
      allStatuses: "كل الحالات",
      activeOnly: "نشط فقط",
      inactiveOnly: "غير نشط فقط",
      defaultSort: "الترتيب الافتراضي",
      nameAsc: "الاسم (أ - ي)",
      nameDesc: "الاسم (ي - أ)",
      loading: "جاري تحميل الاهتمامات...",
      loadError: "حدث خطأ أثناء تحميل البيانات.",
      empty: "لا توجد اهتمامات مطابقة لبحثك حالياً.",
      colName: "اسم الاهتمام",
      colStatus: "الحالة",
      colActions: "الإجراءات",
      active: "نشط",
      inactive: "معطل",
      edit: "تعديل",
      delete: "حذف",
      confirmDelete: (name: string) =>
        `هل أنت متأكد من حذف الاهتمام "${name}"؟`,
      totalRecords: "إجمالي السجلات:",
      updating: "(جاري التحديث...)",
      prev: "السابق",
      next: "التالي",
      pageOf: (current: number, total: number) =>
        `صفحة ${current} من ${total}`,
    },
    en: {
      title: "Interests",
      subtitle: "Manage courses and interest areas for leads",
      addInterest: "+ Add Interest",
      searchPlaceholder: "Search by interest name...",
      allStatuses: "All Statuses",
      activeOnly: "Active Only",
      inactiveOnly: "Inactive Only",
      defaultSort: "Default Sort",
      nameAsc: "Name (A - Z)",
      nameDesc: "Name (Z - A)",
      loading: "Loading interests...",
      loadError: "Failed to load interests.",
      empty: "No interests match your current search or filter.",
      colName: "Interest Name",
      colStatus: "Status",
      colActions: "Actions",
      active: "Active",
      inactive: "Inactive",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: (name: string) =>
        `Are you sure you want to delete interest "${name}"?`,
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
  const interests = data?.data ?? [];

  const handleOpenCreate = () => {
    setEditingInterest(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (interest: InterestDto) => {
    setEditingInterest(interest);
    setIsModalOpen(true);
  };

  const handleToggleActive = (interest: InterestDto) => {
    if (!canManage) return;
    updateMutation.mutate({
      id: interest.id,
      payload: {
        name: interest.name,
        isActive: !interest.isActive,
      },
    });
  };

  const handleDelete = (interest: InterestDto) => {
    if (!canManage) return;
    if (window.confirm(labels.confirmDelete(interest.name))) {
      deleteMutation.mutate(interest.id);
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

        {canManage && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>{labels.addInterest}</span>
          </button>
        )}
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
          value={isActiveFilter}
          onChange={(e) => {
            setIsActiveFilter(e.target.value as "all" | "true" | "false");
            setPageIndex(1);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-colors focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="all">{labels.allStatuses}</option>
          <option value="true">{labels.activeOnly}</option>
          <option value="false">{labels.inactiveOnly}</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPageIndex(1);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-colors focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">{labels.defaultSort}</option>
          <option value="interestAsc">{labels.nameAsc}</option>
          <option value="interestDesc">{labels.nameDesc}</option>
        </select>
      </div>

      {/* جدول البيانات */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {labels.loading}
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-sm text-rose-600 dark:text-rose-400">
            {error instanceof Error ? error.message : labels.loadError}
          </div>
        ) : interests.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {labels.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5 text-start">#</th>
                  <th className="px-4 py-3.5 text-start">{labels.colName}</th>
                  <th className="px-4 py-3.5 text-start">{labels.colStatus}</th>
                  {canManage && (
                    <th className="px-4 py-3.5 text-end">
                      {labels.colActions}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {interests.map((interest) => (
                  <tr
                    key={interest.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      {interest.id}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {interest.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={!canManage}
                        onClick={() => handleToggleActive(interest)}
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                          interest.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        } ${
                          canManage
                            ? interest.isActive
                              ? "hover:bg-emerald-200 dark:hover:bg-emerald-950"
                              : "hover:bg-slate-200 dark:hover:bg-slate-700"
                            : "cursor-default"
                        }`}
                      >
                        {interest.isActive ? labels.active : labels.inactive}
                      </button>
                    </td>
                    {canManage && (
                      <td className="px-4 py-3.5 text-end">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(interest)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{labels.edit}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(interest)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{labels.delete}</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* شريط الـ Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>
              {labels.totalRecords} {totalCount}
            </span>
            {isFetching && !isLoading && (
              <span className="text-indigo-600 dark:text-indigo-400">
                {labels.updating}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pageIndex <= 1}
              onClick={() => setPageIndex((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {isRtl ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
              <span>{labels.prev}</span>
            </button>
            <span className="px-2 font-semibold">
              {labels.pageOf(pageIndex, totalPages)}
            </span>
            <button
              type="button"
              disabled={pageIndex >= totalPages}
              onClick={() =>
                setPageIndex((p) => Math.min(totalPages, p + 1))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <span>{labels.next}</span>
              {isRtl ? (
                <ChevronLeft className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

        <InterestFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingInterest={editingInterest}
        />
    </div>
    );
}