import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/news",
    name: "news",
    component: () => import("./pages/NewsListPage.vue"),
    meta: { title: "Новости", layout: "default", requiresAuth: true },
  },
  {
    path: "/news/create",
    name: "news-create",
    component: () => import("./pages/NewsFormPage.vue"),
    meta: { title: "Добавить новость", layout: "default", requiresAuth: true },
  },
  {
    path: "/news/edit/:id",
    name: "news-edit",
    component: () => import("./pages/NewsFormPage.vue"),
    meta: {
      title: "Редактировать новость",
      layout: "default",
      requiresAuth: true,
    },
  },
];

export default routes;
