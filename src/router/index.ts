import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";
import { getToken } from "@/shared/api";

/**
 * Modül route'larını otomatik topla.
 * Her modül `src/modules/<feature>/routes.ts` dosyasından default olarak
 * bir `RouteRecordRaw[]` export eder. Yeni modül eklemek için router'a
 * elle dokunmaya gerek yok — sadece klasörü oluşturmak yeterli.
 */
const modules = import.meta.glob<{ default: RouteRecordRaw[] }>(
  "../modules/*/routes.ts",
  { eager: true },
);

const moduleRoutes: RouteRecordRaw[] = Object.values(modules).flatMap(
  (mod) => mod.default,
);

const routes: RouteRecordRaw[] = [
  { path: "/", redirect: "/dashboard" },
  ...moduleRoutes,
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("@/shared/components/NotFound.vue"),
    meta: { layout: "blank", title: "Sayfa bulunamadı" },
  },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Auth guard: korunan route'lara girişsiz erişimi engelle, girişli kullanıcıyı
// login sayfasından uzak tut. Token doğrudan storage'dan okunur (store'a bağımsız).
router.beforeEach((to) => {
  const authed = !!getToken();
  if (to.meta.requiresAuth && !authed) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
  if (to.name === "login" && authed) {
    return { path: "/dashboard" };
  }
});

// Sekme başlığını route meta'dan güncelle.
router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · Админ-панель ФБТ`
    : "Админ-панель ФБТ";
});
