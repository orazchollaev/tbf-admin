import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/contact",
    name: "contact",
    component: () => import("./pages/ContactPage.vue"),
    meta: { title: "Контакты", layout: "default", requiresAuth: true },
  },
];

export default routes;
