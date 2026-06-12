import { defineStore } from "pinia";
import { ref } from "vue";
import type { Person } from "../types";

/**
 * Persons store (id 'persons'). API'ler henüz hazır olmadığı için liste boş
 * (mock) tutuluyor. Uçlar gelince fetchPersons gerçek çağrıyla doldurulacak.
 */
export const usePersonsStore = defineStore("persons", () => {
  const persons = ref<Person[]>([]);
  const loading = ref(false);

  // API hazır olunca: personsApi.getAll() ile doldurulacak.
  async function fetchPersons(): Promise<void> {
    // no-op (API hazır değil)
  }

  function removePerson(id: number): void {
    persons.value = persons.value.filter((p) => p.id !== id);
  }

  return { persons, loading, fetchPersons, removePerson };
});
