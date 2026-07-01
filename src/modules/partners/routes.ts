import type { RouteRecordRaw } from "vue-router";

/**
 * Partners modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/partners",
    name: "partners",
    component: () => import("./pages/PartnersListPage.vue"),
    meta: { title: "Партнёры", layout: "default", requiresAuth: true },
  },
];

export default routes;
