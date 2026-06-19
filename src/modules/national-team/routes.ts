import type { RouteRecordRaw } from "vue-router";

/**
 * Milli takım modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/national-team",
    name: "national-team",
    component: () => import("./pages/NationalTeamPage.vue"),
    meta: {
      title: "Сборная",
      layout: "default",
      requiresAuth: true,
    },
  },
];

export default routes;
