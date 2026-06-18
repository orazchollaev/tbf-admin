import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/dashboard",
    name: "dashboard",
    component: () => import("./pages/DashboardPage.vue"),
    meta: { title: "Главная", layout: "default", requiresAuth: true },
  },
];

export default routes;
