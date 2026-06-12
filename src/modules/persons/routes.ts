import type { RouteRecordRaw } from "vue-router";

/**
 * Persons modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/persons",
    name: "persons",
    component: () => import("./pages/PersonsListPage.vue"),
    meta: { title: "Персоны", layout: "default", requiresAuth: true },
  },
];

export default routes;
