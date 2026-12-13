import { useUiStore } from "../Store/useUiStore";

export const translations = {
    ar: {
        brandName: "DevSparks CRM",
        dashboard: "لوحة التحكم",
        leads: "العملاء المحتملون",
        callLogs: "سجل المكالمات",
        sources: "مصادر العملاء",
        statuses: "حالات العملاء",
        interests: "الاهتمامات",
        lostReasons: "أسباب الفقد",
        users: "مندوبو المبيعات",
        logout: "تسجيل الخروج",
        unauthorizedTitle: "غير مصرح لك بالوصول لهذه الصفحة",
        unauthorizedDesc: "حسابك الحالي لا يملك الصلاحية المطلوبة لفتح هذا القسم.",
        backToDashboard: "العودة إلى لوحة التحكم",
        lightMode: "الوضع الفاتح",
        darkMode: "الوضع الداكن",
        switchToEn: "English",
        switchToAr: "العربية",
        roleSalesManager: "مدير مبيعات",
        roleSalesperson: "مسؤول مبيعات",
    },
    en: {
        brandName: "DevSparks CRM",
        dashboard: "Dashboard",
        leads: "Leads",
        callLogs: "Call Logs",
        sources: "Sources",
        statuses: "Statuses",
        interests: "Interests",
        lostReasons: "Lost Reasons",
        users: "Salespersons",
        logout: "Logout",
        unauthorizedTitle: "Access Denied",
        unauthorizedDesc: "Your current role does not have permission to view this page.",
        backToDashboard: "Back to Dashboard",
        lightMode: "Light Mode",
        darkMode: "Dark Mode",
        switchToEn: "English",
        switchToAr: "العربية",
        roleSalesManager: "Sales Manager",
        roleSalesperson: "Salesperson",
    },
} as const;

export function useI18n() {
    const lang = useUiStore((state) => state.lang);
    return {
        lang,
        isRtl: lang === "ar",
        t: translations[lang],
    };
}