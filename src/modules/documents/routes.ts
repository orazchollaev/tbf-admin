import type { RouteRecordRaw } from "vue-router";

/**
 * Documents modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/documents",
    name: "documents",
    component: () => import("./pages/DocumentsListPage.vue"),
    meta: { title: "Документы", layout: "default", requiresAuth: true },
  },
];

export default routes;
