import type { RouteRecordRaw } from "vue-router";

/**
 * Clubs modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/clubs",
    name: "clubs",
    component: () => import("./pages/ClubsListPage.vue"),
    meta: { title: "Клубы", layout: "default", requiresAuth: true },
  },
];

export default routes;
