import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppLanguage = "ar" | "en";
export type AppTheme = "light" | "dark";

interface UiState {
    lang: AppLanguage;
    theme: AppTheme;
    isMobileSidebarOpen: boolean;
    setLang: (lang: AppLanguage) => void;
    toggleLang: () => void;
    setTheme: (theme: AppTheme) => void;
    toggleTheme: () => void;
    setMobileSidebarOpen: (open: boolean) => void;
}

export function applyDocumentPreferences(
    lang: AppLanguage,
    theme: AppTheme
): void {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";

    if (theme === "dark") {
        root.classList.add("dark");
    } else {
        root.classList.remove("dark");
    }
}

export const useUiStore = create<UiState>()(
    persist(
        (set, get) => ({
        lang: "ar",
        theme: "light",
        isMobileSidebarOpen: false,

        setLang: (lang) => {
            applyDocumentPreferences(lang, get().theme);
            set({ lang });
        },

        toggleLang: () => {
            const nextLang: AppLanguage = get().lang === "ar" ? "en" : "ar";
            applyDocumentPreferences(nextLang, get().theme);
            set({ lang: nextLang });
        },

        setTheme: (theme) => {
            applyDocumentPreferences(get().lang, theme);
            set({ theme });
        },

        toggleTheme: () => {
            const nextTheme: AppTheme = get().theme === "light" ? "dark" : "light";
            applyDocumentPreferences(get().lang, nextTheme);
            set({ theme: nextTheme });
        },

        setMobileSidebarOpen: (open) => {
            set({ isMobileSidebarOpen: open });
        },
        }),
        {
        name: "devsparks-ui-storage",
        partialize: (state) => ({
            lang: state.lang,
            theme: state.theme,
        }),
        onRehydrateStorage: () => (state) => {
            if (state) {
            applyDocumentPreferences(state.lang, state.theme);
            }
        },
        }
    )
);

applyDocumentPreferences(
    useUiStore.getState().lang,
    useUiStore.getState().theme
);