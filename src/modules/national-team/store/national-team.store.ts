import { defineStore } from "pinia";
import { reactive, ref } from "vue";
import { nationalTeamApi } from "../api/national-team.api";
import type {
  AddCategoryPayload,
  NationalCoach,
  NationalFilters,
  NationalPlayer,
  NTCategory,
  UpdateCategoryPayload,
} from "../types";

/**
 * Milli takım store'u. Aktif filtre (format/type/gender) hangi kadronun
 * gösterileceğini belirler; filtre değişince listeler yeniden yüklenir.
 */
export const useNationalTeamStore = defineStore("nationalTeam", () => {
  const filters = reactive<NationalFilters>({
    format: "5x5",
    type: "senior",
    gender: "male",
  });

  const players = ref<NationalPlayer[]>([]);
  const coaches = ref<NationalCoach[]>([]);
  const categories = ref<NTCategory[]>([]);
  const loadingPlayers = ref(false);
  const loadingCoaches = ref(false);
  const loadingCategories = ref(false);

  function snapshot(): NationalFilters {
    return {
      format: filters.format,
      type: filters.type,
      gender: filters.gender,
    };
  }

  async function loadPlayers(): Promise<void> {
    loadingPlayers.value = true;
    try {
      const { data } = await nationalTeamApi.getPlayers(snapshot());
      players.value = data ?? [];
    } finally {
      loadingPlayers.value = false;
    }
  }

  async function loadCoaches(): Promise<void> {
    loadingCoaches.value = true;
    try {
      const { data } = await nationalTeamApi.getCoaches(snapshot());
      coaches.value = data ?? [];
    } finally {
      loadingCoaches.value = false;
    }
  }

  async function loadAll(): Promise<void> {
    await Promise.all([loadPlayers(), loadCoaches()]);
  }

  function setFilters(patch: Partial<NationalFilters>): Promise<void> {
    Object.assign(filters, patch);
    return loadAll();
  }

  /* ----------------------------------------------------------- player ops */

  /** Seçili kişileri aktif filtre + composition ile kadroya ekler. */
  async function addPlayers(
    personIds: number[],
    composition: string,
  ): Promise<void> {
    const f = snapshot();
    await Promise.all(
      personIds.map((player_id) =>
        nationalTeamApi.addPlayer({ player_id, composition, ...f }),
      ),
    );
    await loadPlayers();
  }

  /** Oyuncunun kadrosunu (composition) değiştirir. */
  async function updatePlayerComposition(
    p: NationalPlayer,
    composition: string,
  ): Promise<void> {
    await nationalTeamApi.updatePlayer({
      id: p.id,
      player_id: p.player_id,
      format: p.format,
      type: p.type,
      gender: p.gender,
      composition,
    });
    await loadPlayers();
  }

  async function removePlayer(id: number): Promise<void> {
    await nationalTeamApi.removePlayer(id);
    await loadPlayers();
  }

  /* ----------------------------------------------------------- coach ops */

  async function addCoaches(personIds: number[]): Promise<void> {
    const f = snapshot();
    await Promise.all(
      personIds.map((coach_id) => nationalTeamApi.addCoach({ coach_id, ...f })),
    );
    await loadCoaches();
  }

  async function removeCoach(id: number): Promise<void> {
    await nationalTeamApi.removeCoach(id);
    await loadCoaches();
  }

  /* -------------------------------------------------------- category ops */

  async function loadCategories(): Promise<void> {
    loadingCategories.value = true;
    try {
      const { data } = await nationalTeamApi.getCategories();
      categories.value = data ?? [];
    } finally {
      loadingCategories.value = false;
    }
  }

  async function addCategory(payload: AddCategoryPayload): Promise<void> {
    await nationalTeamApi.addCategory(payload);
    await loadCategories();
  }

  async function updateCategory(payload: UpdateCategoryPayload): Promise<void> {
    await nationalTeamApi.updateCategory(payload);
    await loadCategories();
  }

  async function removeCategory(id: number): Promise<void> {
    await nationalTeamApi.removeCategory(id);
    await loadCategories();
  }

  return {
    filters,
    players,
    coaches,
    categories,
    loadingPlayers,
    loadingCoaches,
    loadingCategories,
    loadAll,
    loadPlayers,
    loadCoaches,
    loadCategories,
    setFilters,
    addPlayers,
    updatePlayerComposition,
    removePlayer,
    addCoaches,
    removeCoach,
    addCategory,
    updateCategory,
    removeCategory,
  };
});
