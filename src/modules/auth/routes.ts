import type { RouteRecordRaw } from "vue-router";

/**
 * Auth modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "login",
    component: () => import("./pages/LoginPage.vue"),
    meta: { title: "Вход", layout: "blank" },
  },
];

export default routes;
