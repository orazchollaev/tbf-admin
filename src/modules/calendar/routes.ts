import type { RouteRecordRaw } from "vue-router";

/**
 * Calendar modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/calendar",
    name: "calendar",
    component: () => import("./pages/CalendarListPage.vue"),
    meta: { title: "Календарь", layout: "default", requiresAuth: true },
  },
];

export default routes;
