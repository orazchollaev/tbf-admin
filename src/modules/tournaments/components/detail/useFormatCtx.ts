import { ref, computed, watch, type Ref } from "vue";
import { useTournamentStore } from "../../store/tournament.store";
import { pickName } from "../../mappers";
import { seedOrder as calcSeedOrder, nextPow2 } from "../../utils/fixtures";
import type { Category, FormatType, FormatConfig } from "../../types";

export type SeedLabel = string;
export interface SeedMatch {
  home: SeedLabel;
  away: SeedLabel;
}
export interface PoolGroup {
  label: string;
  entries: string[];
}

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const LEG_OPTIONS = [
  { label: "Один круг", value: 1 },
  { label: "Два круга", value: 2 },
];

export const FORMAT_CTX_KEY = Symbol("formatCtx");

export function useFormatCtx(selectedCat: Readonly<Ref<Category | null>>) {
  const store = useTournamentStore();

  /* ── Config state ── */
  const hasPool = ref(false);
  const hasKO = ref(false);
  const pools = ref(1);
  const legs = ref<1 | 2>(1);
  const qualifiers = ref(2);
  const thirdPlace = ref(true);
  const placementFifth = ref(false);
  const placementSeventh = ref(false);
  const koLegs = ref<1 | 2 | 3>(1);
  const _loadedFormat = ref<FormatType | null>(null);

  function loadFromCat(cat: Category): void {
    _loadedFormat.value = cat.format;
    const f = cat.format;
    const c = cat.format_config ?? {};
    hasPool.value = [
      "league",
      "round_robin",
      "group_stage",
      "group_playoff",
    ].includes(f);
    hasKO.value = ["single_elim", "double_elim", "group_playoff"].includes(f);
    pools.value = f === "league" || f === "round_robin" ? 1 : (c.groups ?? 2);
    legs.value = (c.legs ?? 1) as 1 | 2;
    qualifiers.value = c.qualifiers_per_group ?? 2;
    thirdPlace.value = c.third_place ?? true;
    placementFifth.value = c.placement_fifth ?? false;
    placementSeventh.value = c.placement_seventh ?? false;
    koLegs.value = (c.ko_legs ?? 1) as 1 | 2 | 3;
  }
  watch(
    selectedCat,
    (cat) => {
      if (cat) loadFromCat(cat);
    },
    { immediate: true },
  );

  const seedBoard = ref<SeedMatch[]>([]);

  function deriveFormat(): FormatType {
    if (
      _loadedFormat.value === "round_robin" &&
      hasPool.value &&
      !hasKO.value &&
      pools.value === 1
    )
      return "round_robin";
    if (_loadedFormat.value === "double_elim" && !hasPool.value && hasKO.value)
      return "double_elim";
    if (!hasPool.value && !hasKO.value) return "custom";
    if (hasPool.value && hasKO.value) return "group_playoff";
    if (hasPool.value && pools.value === 1) return "league";
    if (hasPool.value && pools.value > 1) return "group_stage";
    return "single_elim";
  }
  function buildConfig(): FormatConfig {
    const f = deriveFormat();
    const kl = koLegs.value > 1 ? { ko_legs: koLegs.value } : {};
    const so =
      hasKO.value && seedBoard.value.length
        ? { seed_order: seedBoard.value.flatMap((m) => [m.home, m.away]) }
        : {};
    if (f === "league") return { legs: legs.value };
    if (f === "group_stage")
      return {
        groups: pools.value,
        legs: legs.value,
        third_place: thirdPlace.value,
        placement_ranks: [2],
      };
    if (f === "single_elim")
      return {
        seeded: true,
        third_place: thirdPlace.value,
        placement_fifth: placementFifth.value,
        ...kl,
        ...so,
      };
    if (f === "group_playoff")
      return {
        groups: pools.value,
        legs: legs.value,
        qualifiers_per_group: qualifiers.value,
        third_place: thirdPlace.value,
        placement_fifth: placementFifth.value,
        placement_seventh: placementSeventh.value,
        ...kl,
        ...so,
      };
    return {};
  }

  /* ── Derived stats ── */
  const teamCount = computed(() =>
    selectedCat.value ? store.teamsFor(selectedCat.value.id).length : 0,
  );
  const catTeams = computed(() =>
    selectedCat.value ? store.teamsFor(selectedCat.value.id) : [],
  );
  const teamsPerPool = computed(() =>
    pools.value > 0
      ? Math.max(2, Math.ceil(teamCount.value / pools.value))
      : teamCount.value,
  );
  const koTeamCount = computed(() => {
    if (!hasKO.value) return 0;
    if (!hasPool.value) return teamCount.value;
    return pools.value * qualifiers.value;
  });

  /** 3x3'te 5./7. lik oynanmaz — sadece 5x5 turnuvalarında ayar gösterilir. */
  const is5x5 = computed(() => store.tournament?.game_type === "5x5");

  // group_playoff'ta Q=1 ise 3.lük fallback rank Q'yu kullanır; 5./7. bir sonrakinden başlar.
  const fifthRank = computed(() =>
    qualifiers.value === 1 ? qualifiers.value + 1 : qualifiers.value,
  );
  const seventhRank = computed(() => fifthRank.value + 1);

  const fifthAvailable = computed(() => {
    if (!hasKO.value) return false;
    if (hasPool.value)
      return pools.value === 2 && teamsPerPool.value > fifthRank.value;
    return teamCount.value === 6;
  });
  const seventhAvailable = computed(
    () =>
      hasKO.value &&
      hasPool.value &&
      pools.value === 2 &&
      teamsPerPool.value > seventhRank.value,
  );

  watch([is5x5, fifthAvailable], ([ok5x5, avail]) => {
    if (!ok5x5 || !avail) placementFifth.value = false;
  });
  watch([is5x5, seventhAvailable], ([ok5x5, avail]) => {
    if (!ok5x5 || !avail) placementSeventh.value = false;
  });

  function poolGames(n: number) {
    return Math.floor((n * (n - 1)) / 2) * legs.value;
  }
  const totalPoolGames = computed(() => {
    if (!hasPool.value) return 0;
    return poolGames(teamsPerPool.value) * pools.value;
  });
  const totalKOGames = computed(() => {
    if (!hasKO.value) return 0;
    const bracketGames = koTeamCount.value - 1;
    let placementGames = 0;
    if (thirdPlace.value) placementGames += 1;
    if (placementFifth.value) placementGames += 1;
    if (placementSeventh.value) placementGames += 1;
    // Plasman maçları (3./5./7.lik) de ko_legs kadar ayak oynar.
    return (bracketGames + placementGames) * koLegs.value;
  });
  const totalGames = computed(() => totalPoolGames.value + totalKOGames.value);
  const totalHours = computed(() => ((totalGames.value * 20) / 60).toFixed(1));

  const poolGroups = computed<PoolGroup[]>(() => {
    if (!hasPool.value) return [];
    const isLeague = pools.value === 1;
    return Array.from({ length: pools.value }, (_, i) => {
      const letter = LETTERS[i];
      const assigned = isLeague
        ? catTeams.value
        : catTeams.value.filter((t) => t.group === letter);
      const entries = assigned.length
        ? assigned.map((t) => pickName(t.name))
        : Array.from({ length: teamsPerPool.value }, (_, j) =>
            isLeague ? `Команда ${j + 1}` : `${letter}/${j + 1}`,
          );
      return { label: isLeague ? "Все команды" : `Группа ${letter}`, entries };
    });
  });

  const allSeeded = computed(() => {
    if (!selectedCat.value) return false;
    if (pools.value === 1) return teamCount.value > 0;
    return catTeams.value.every((t) => !!t.group);
  });

  /* ── Group drag-drop ── */
  const dragTeamId = ref<number | null>(null);
  const dropGroupTarget = ref<string>("");
  const unassignedTeams = computed(() =>
    catTeams.value.filter((t) => !t.group),
  );

  function onTeamDragStart(e: DragEvent, id: number) {
    dragTeamId.value = id;
    if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
  }
  function onTeamDragEnd() {
    dragTeamId.value = null;
    dropGroupTarget.value = "";
  }
  function onGroupDragOver(e: DragEvent, key: string) {
    e.preventDefault();
    dropGroupTarget.value = key;
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
  }
  function onGroupDragLeave(e: DragEvent) {
    if (!(e.currentTarget as HTMLElement)?.contains(e.relatedTarget as Node))
      dropGroupTarget.value = "";
  }
  async function onGroupDrop(e: DragEvent, letter: string | null) {
    e.preventDefault();
    if (dragTeamId.value === null) return;
    const team = catTeams.value.find((t) => t.id === dragTeamId.value);
    if (team) await store.assignTeamGroup(team, letter);
    onTeamDragEnd();
  }

  // Grup içi satır hedefi: bir takımın üstüne bırakınca yeniden sırala.
  function onTeamRowDragOver(e: DragEvent, targetTeamId: number) {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    const target = catTeams.value.find((t) => t.id === targetTeamId);
    if (target?.group) dropGroupTarget.value = target.group;
  }
  async function onTeamRowDrop(e: DragEvent, targetTeamId: number) {
    e.preventDefault();
    e.stopPropagation();
    if (dragTeamId.value === null) return;
    const team = catTeams.value.find((t) => t.id === dragTeamId.value);
    const target = catTeams.value.find((t) => t.id === targetTeamId);
    if (team && target) {
      if (team.group != null && team.group === target.group) {
        store.reorderTeamInGroup(team, targetTeamId);
      } else if (target.group != null) {
        // Farklı gruptaki satıra bırakma = o gruba ata (sona ekle).
        await store.assignTeamGroup(team, target.group);
      }
    }
    onTeamDragEnd();
  }
  async function autoSeedGroups() {
    if (!selectedCat.value) return;
    await store.randomizeGroups(selectedCat.value);
  }
  async function resetGroupSeeds() {
    await Promise.all(
      catTeams.value
        .filter((t) => t.group)
        .map((t) => store.assignTeamGroup(t, null)),
    );
  }
  async function clearGroup(letter: string) {
    await Promise.all(
      catTeams.value
        .filter((t) => t.group === letter)
        .map((t) => store.assignTeamGroup(t, null)),
    );
  }

  /* ── Seed board ── */
  const draggingSeed = ref<{
    label: SeedLabel;
    fromIdx: number;
    fromSlot: "home" | "away";
  } | null>(null);
  const seedDropTarget = ref<string>("");

  const availableSeeds = computed<SeedLabel[]>(() => {
    if (!hasPool.value && hasKO.value)
      return catTeams.value.map((t) => String(t.id));
    const out: SeedLabel[] = [];
    for (let r = 1; r <= qualifiers.value; r++)
      for (let g = 0; g < pools.value; g++) out.push(`${LETTERS[g]}/${r}`);
    return out;
  });

  function seedLabelDisplay(label: SeedLabel): string {
    if (/^\d+$/.test(label)) return store.teamName(Number(label));
    return label;
  }

  function buildStandardSeedBoard() {
    if (!hasPool.value && hasKO.value) {
      const teams = catTeams.value;
      if (teams.length < 2) return;
      const size = nextPow2(teams.length);
      const order = calcSeedOrder(size);
      const slots = order.map((s1) =>
        teams[s1 - 1] ? String(teams[s1 - 1].id) : "?",
      );
      const matches: SeedMatch[] = [];
      for (let i = 0; i < slots.length; i += 2)
        matches.push({ home: slots[i], away: slots[i + 1] ?? "?" });
      seedBoard.value = matches;
      return;
    }
    const n = pools.value;
    const q = qualifiers.value;
    const matches: SeedMatch[] = [];
    if (n === 2 && q >= 2) {
      matches.push({ home: "A/1", away: "B/2" });
      matches.push({ home: "B/1", away: "A/2" });
      if (q >= 3) matches.push({ home: "A/3", away: "B/3" });
    } else {
      // Cross-seed: rank-first order [A/1, B/1, C/1, A/2, B/2, C/2, ...]
      const crossSeeds: SeedLabel[] = [];
      for (let r = 1; r <= q; r++)
        for (let g = 0; g < n; g++) crossSeeds.push(`${LETTERS[g]}/${r}`);
      for (let i = 0; i < crossSeeds.length; i += 2)
        matches.push({ home: crossSeeds[i], away: crossSeeds[i + 1] ?? "?" });
    }
    seedBoard.value = matches;
  }

  function buildRandomSeedBoard() {
    if (!hasPool.value && hasKO.value) {
      // Takımları rastgele sırala, sonra standart seed algoritmasıyla yerleştir —
      // böylece bay'lar (varsa) her zaman farklı yarılara düşer, birbirleriyle eşleşmez.
      const teams = [...catTeams.value].sort(() => Math.random() - 0.5);
      if (teams.length < 2) return;
      const size = nextPow2(teams.length);
      const order = calcSeedOrder(size);
      const slots = order.map((s1) =>
        teams[s1 - 1] ? String(teams[s1 - 1].id) : "?",
      );
      const matches: SeedMatch[] = [];
      for (let i = 0; i < slots.length; i += 2)
        matches.push({ home: slots[i], away: slots[i + 1] ?? "?" });
      seedBoard.value = matches;
      return;
    }
    const seeds = [...availableSeeds.value].sort(() => Math.random() - 0.5);
    const matches: SeedMatch[] = [];
    for (let i = 0; i < seeds.length; i += 2)
      matches.push({ home: seeds[i], away: seeds[i + 1] ?? "?" });
    seedBoard.value = matches;
  }

  watch(
    [pools, qualifiers, hasKO, catTeams],
    () => {
      if (hasKO.value) buildStandardSeedBoard();
    },
    { immediate: true },
  );

  function onSeedDragStart(
    e: DragEvent,
    label: SeedLabel,
    idx: number,
    slot: "home" | "away",
  ) {
    draggingSeed.value = { label, fromIdx: idx, fromSlot: slot };
    if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
  }
  function onSeedDragEnd() {
    draggingSeed.value = null;
    seedDropTarget.value = "";
  }
  function onSeedDragOver(e: DragEvent, key: string) {
    e.preventDefault();
    seedDropTarget.value = key;
  }
  function onSeedDrop(idx: number, slot: "home" | "away") {
    if (!draggingSeed.value) return;
    const board = seedBoard.value.map((m) => ({ ...m }));
    const from = draggingSeed.value;
    const swap = board[idx][slot];
    board[idx][slot] = from.label;
    board[from.fromIdx][from.fromSlot] = swap;
    seedBoard.value = board;
    onSeedDragEnd();
  }

  return {
    hasPool,
    hasKO,
    pools,
    legs,
    qualifiers,
    thirdPlace,
    placementFifth,
    placementSeventh,
    koLegs,
    deriveFormat,
    buildConfig,
    teamCount,
    catTeams,
    koTeamCount,
    teamsPerPool,
    is5x5,
    fifthAvailable,
    seventhAvailable,
    totalPoolGames,
    totalKOGames,
    totalGames,
    totalHours,
    poolGroups,
    allSeeded,
    unassignedTeams,
    dragTeamId,
    dropGroupTarget,
    onTeamDragStart,
    onTeamDragEnd,
    onGroupDragOver,
    onGroupDragLeave,
    onGroupDrop,
    onTeamRowDragOver,
    onTeamRowDrop,
    autoSeedGroups,
    resetGroupSeeds,
    clearGroup,
    seedBoard,
    draggingSeed,
    seedDropTarget,
    availableSeeds,
    seedLabelDisplay,
    buildStandardSeedBoard,
    buildRandomSeedBoard,
    onSeedDragStart,
    onSeedDragEnd,
    onSeedDragOver,
    onSeedDrop,
  };
}

export type FormatCtx = ReturnType<typeof useFormatCtx>;
