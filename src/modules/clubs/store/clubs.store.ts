import { defineStore } from "pinia";
import { ref } from "vue";
import { clubsApi, type GetClubsParams } from "../api/clubs.api";
import type { Club } from "../types";

/**
 * Clubs store (id 'clubs'). Kulüp listesini API'den (get-all-clubs) tutar.
 * Sayfalama şimdilik istemci tarafında (DataTable) yapıldığı için tek seferde
 * geniş bir limit ile çekiyoruz.
 */
export const useClubsStore = defineStore("clubs", () => {
  const clubs = ref<Club[]>([]);
  const totalCount = ref(0);
  const loading = ref(false);

  async function fetchClubs(search?: string): Promise<void> {
    loading.value = true;
    try {
      const params: GetClubsParams = { limit: 100, page: 1 };
      if (search) params.search = search;
      const { data } = await clubsApi.getAll(params);
      clubs.value = data.data ?? [];
      totalCount.value = data.total_count ?? clubs.value.length;
    } finally {
      loading.value = false;
    }
  }

  async function removeClub(id: number): Promise<void> {
    await clubsApi.remove(id);
    clubs.value = clubs.value.filter((c) => c.id !== id);
  }

  return { clubs, totalCount, loading, fetchClubs, removeClub };
});
