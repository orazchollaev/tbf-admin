/**
 * Turnuva LİSTE store'u — useListResource ile sayfalama/arama/filtre.
 * (Detay sayfası ayrı store kullanır: tournament.store.ts)
 */

import { defineStore } from "pinia";
import {
  useListResource,
  type ListResourceApi,
} from "@/shared/composables/useListResource";
import { tournamentsApi } from "../api/tournaments.api";
import type { Tournament } from "../types";

type NewTournament = Omit<Tournament, "id">;

export const useTournamentsStore = defineStore("tournaments", () => {
  // Gateway getAll/remove şekli useListResource ile uyumlu (AxiosResponse
  // yerine düz { data } döner); arayüz aynı olduğundan güvenli cast.
  const r = useListResource<Tournament>(
    tournamentsApi as unknown as ListResourceApi<Tournament>,
    { pageSize: 10 },
  );

  return {
    tournaments: r.items,
    totalCount: r.totalCount,
    loading: r.loading,
    initialLoading: r.initialLoading,
    error: r.error,
    page: r.page,
    pageSize: r.pageSize,
    filters: r.filters,

    fetchTournaments: r.load,
    setTournamentsPage: r.setPage,
    searchTournaments: r.setSearch,
    setTournamentsFilters: r.setFilters,
    removeTournament: r.remove,

    createTournament: (body: NewTournament): Promise<Tournament> =>
      tournamentsApi.add(body),
  };
});
