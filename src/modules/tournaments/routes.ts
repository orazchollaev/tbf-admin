import type { RouteRecordRaw } from "vue-router";

/**
 * Tournaments modülü route'ları. router/index.ts bunları otomatik toplar.
 */
const routes: RouteRecordRaw[] = [
  {
    path: "/tournaments",
    name: "tournaments",
    component: () => import("./pages/TournamentsListPage.vue"),
    meta: { title: "Турниры", layout: "default", requiresAuth: true },
  },
  {
    path: "/tournaments/new",
    name: "tournament-create",
    component: () => import("./pages/TournamentCreatePage.vue"),
    meta: { title: "Новый турнир", layout: "default", requiresAuth: true },
  },
  {
    path: "/tournaments/:id",
    name: "tournament-detail",
    component: () => import("./pages/TournamentDetailPage.vue"),
    meta: { title: "Турнир", layout: "default", requiresAuth: true },
  },
  {
    path: "/tournaments/:id/teams/:teamId",
    name: "tournament-team-detail",
    component: () => import("./pages/TeamDetailPage.vue"),
    meta: { title: "Команда", layout: "default", requiresAuth: true },
  },
];

export default routes;
