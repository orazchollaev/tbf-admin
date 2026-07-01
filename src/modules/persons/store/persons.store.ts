import { defineStore } from "pinia";
import { useListResource } from "@/shared/composables/useListResource";
import { personsApi } from "../api/persons.api";
import type { Person, PersonRole, Gender } from "../types";

export const usePersonsStore = defineStore("persons", () => {
  const r = useListResource<Person>(personsApi, { pageSize: 10 });

  return {
    persons: r.items,
    totalCount: r.totalCount,
    loading: r.loading,
    initialLoading: r.initialLoading,
    error: r.error,
    page: r.page,
    pageSize: r.pageSize,
    fetchPersons: r.load,
    setPersonsPage: r.setPage,
    searchPersons: r.setSearch,
    setPersonsRole: (role?: PersonRole) => r.setFilters({ sortByRole: role }),
    setPersonsGender: (gender?: Gender) =>
      r.setFilters({ sortByGender: gender }),
    removePerson: r.remove,
  };
});
