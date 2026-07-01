import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/about",
    name: "about",
    component: () => import("./pages/AboutPage.vue"),
    meta: { title: "О нас", layout: "default", requiresAuth: true },
  },
];

export default routes;
