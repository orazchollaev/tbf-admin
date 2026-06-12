import type { RouteRecordRaw } from "vue-router";

/**
 * Dashboard modülünün route tanımı.
 * router/index.ts bu dosyayı `import.meta.glob` ile otomatik bulur.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/dashboard",
    name: "dashboard",
    component: () => import("./pages/DashboardPage.vue"),
    meta: { title: "Главная", layout: "default", requiresAuth: true },
  },
];

export default routes;
