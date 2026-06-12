import { defineStore } from "pinia";
import { ref } from "vue";
import type { Stat } from "../types";

/**
 * Dashboard store — setup-store stili. Modüle özgü id ('dashboard').
 * Şimdilik veriyi sahte (mock) üretiyor; ileride API katmanına bağlanır.
 */
export const useDashboardStore = defineStore("dashboard", () => {
  const stats = ref<Stat[]>([]);
  const loading = ref(false);

  async function fetchStats(): Promise<void> {
    loading.value = true;
    // Gerçek API yerine simülasyon
    await new Promise((resolve) => setTimeout(resolve, 300));
    stats.value = [
      { key: "users", label: "Пользователи", value: 1280, icon: "pi pi-users" },
      { key: "clubs", label: "Клубы", value: 342, icon: "pi pi-shield" },
      { key: "matches", label: "Матчи", value: 58, icon: "pi pi-flag" },
      {
        key: "tickets",
        label: "Открытые заявки",
        value: 17,
        icon: "pi pi-inbox",
      },
    ];
    loading.value = false;
  }

  return { stats, loading, fetchStats };
});
