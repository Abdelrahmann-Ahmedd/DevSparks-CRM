import type { UserRole } from "../Types/auth";

export type NavTranslationKey =
  | "dashboard"
  | "leads"
  | "callLogs"
  | "sources"
  | "statuses"
  | "interests"
  | "lostReasons"
  | "users";

export type NavIconName =
  | "layout-dashboard"
  | "users"
  | "phone-call"
  | "git-branch"
  | "list-checks"
  | "alert-circle"
  | "bookmark"
  | "shield-check";

export interface NavItem {
  id: string;
  labelKey: NavTranslationKey;
  path: string;
  icon: NavIconName;
  allowedRoles?: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    labelKey: "dashboard",
    path: "/dashboard",
    icon: "layout-dashboard",
  },
  {
    id: "leads",
    labelKey: "leads",
    path: "/leads",
    icon: "users",
  },
  {
    id: "call-logs",
    labelKey: "callLogs",
    path: "/call-logs",
    icon: "phone-call",
    allowedRoles: ["SalesManager", "Salesperson"],
  },
  {
    id: "sources",
    labelKey: "sources",
    path: "/sources",
    icon: "git-branch",
    allowedRoles: ["SalesManager"],
  },
  {
    id: "statuses",
    labelKey: "statuses",
    path: "/statuses",
    icon: "list-checks",
    allowedRoles: ["SalesManager"],
  },
  {
    id: "interests",
    labelKey: "interests",
    path: "/interests",
    icon: "bookmark",
    allowedRoles: ["SalesManager"],
  },
  {
    id: "lost-reasons",
    labelKey: "lostReasons",
    path: "/lost-reasons",
    icon: "alert-circle",
    allowedRoles: ["SalesManager"],
  },
  {
    id: "users",
    labelKey: "users",
    path: "/users",
    icon: "shield-check",
    allowedRoles: ["SalesManager"],
  },
];