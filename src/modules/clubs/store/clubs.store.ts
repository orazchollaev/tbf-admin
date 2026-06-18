import { defineStore } from "pinia";
import { useListResource } from "@/shared/composables/useListResource";
import { clubsApi } from "../api/clubs.api";
import type { Club } from "../types";

export const useClubsStore = defineStore("clubs", () => {
  const r = useListResource<Club>(clubsApi, { pageSize: 10 });

  return {
    clubs: r.items,
    totalCount: r.totalCount,
    loading: r.loading,
    initialLoading: r.initialLoading,
    error: r.error,
    page: r.page,
    pageSize: r.pageSize,
    fetchClubs: r.load,
    setClubsPage: r.setPage,
    searchClubs: r.setSearch,
    removeClub: r.remove,
  };
});
