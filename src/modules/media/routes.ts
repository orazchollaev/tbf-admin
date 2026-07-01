import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/media",
    name: "media",
    component: () => import("./pages/MediaPage.vue"),
    meta: { title: "Медиа", layout: "default", requiresAuth: true },
  },
];

export default routes;
