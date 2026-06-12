/**
 * Dashboard modülünün public API'si (barrel).
 * Modül dışından erişim bu dosya üzerinden yapılır.
 */
export { default as routes } from "./routes";
export { useDashboardStore } from "./store/dashboard.store";
export type { Stat } from "./types";
