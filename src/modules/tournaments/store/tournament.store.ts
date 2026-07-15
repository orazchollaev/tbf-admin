/**
 * Turnuva DETAY store'u — orkestrasyon + durum. Tüm "kaydetme/üretme/skor"
 * mantığı burada: api katmanından veri çeker/yazar, hesaplamaları utils'e
 * devreder. Bileşenler yalnızca bu store'u okur ve aksiyon çağırır.
 */

import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { tournamentsApi } from "../api/tournaments.api";
import { FORFEIT_SCORE } from "../types";
import {
  generateRoundRobin,
  generateSingleElim,
  generateGroupMatches,
  buildPlayoffDrafts,
  placementMatchSpecs,
  placementSkeletonDrafts,
  splitGroups,
  expandKOLegs,
  GROUP_LETTERS,
  nextPow2,
  seedOrder,
  type DraftMatch,
} from "../utils/fixtures";
import {
  resolveAdvancements,
  getWinnerId,
  isDecided,
  groupTies,
  evaluateTie,
} from "../utils/result";
import { computeStandings } from "../utils/standings";
import { toBracketryData } from "../utils/bracket";
import {
  computeFinalStandings,
  isCategoryFinished as isCategoryFinishedPure,
} from "../utils/finalRanking";
import {
  fromCategoryForm,
  fromCourtForm,
  fromTeamForm,
  fromMatchForm,
  pickName,
} from "../mappers";
import type {
  AgeCategory,
  Category,
  CategoryFormModel,
  Court,
  CourtFormModel,
  Forfeit,
  FormatConfig,
  Match,
  MatchFormModel,
  Team,
  TeamFormModel,
} from "../types";

export interface GenerateResult {
  ok: boolean;
  reason?: "unsupported" | "not_enough_teams" | "groups_incomplete";
  count?: number;
}

export interface PodiumEntry {
  rank: 1 | 2 | 3;
  teamId: number;
}

export const useTournamentStore = defineStore("tournament-detail", () => {
  /* --------------------------------------------------------------- state */
  const tournament = ref<import("../types").Tournament | null>(null);
  const ageCategories = ref<AgeCategory[]>([]);
  const categories = ref<Category[]>([]);
  const courts = ref<Court[]>([]);
  const teams = ref<Team[]>([]);
  const matches = ref<Match[]>([]);
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);

  // Grup içi el ile sıralama — backend tm_teams'te `order` sütunu yok, bu yüzden
  // sıra frontend'te localStorage'da tutulur (takım id → indeks). list() refetch
  // sırayı silmez; teamsFor okuma anında bu haritayı uygular.
  const TEAM_ORDER_KEY = "tbf_team_order";
  function loadTeamOrder(): Record<number, number> {
    try {
      return JSON.parse(localStorage.getItem(TEAM_ORDER_KEY) ?? "{}");
    } catch {
      return {};
    }
  }
  const teamOrder = ref<Record<number, number>>(loadTeamOrder());
  function persistTeamOrder(): void {
    localStorage.setItem(TEAM_ORDER_KEY, JSON.stringify(teamOrder.value));
  }
  const ORDER_MAX = Number.MAX_SAFE_INTEGER;
  const teamOrderOf = (id: number): number => teamOrder.value[id] ?? ORDER_MAX;

  /* --------------------------------------------------------------- load */
  async function loadDetail(id: number): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const [t, ages, cats, crts, tms, mts] = await Promise.all([
        tournamentsApi.getById(id),
        tournamentsApi.ageCategories.list(),
        tournamentsApi.categories.list(id),
        tournamentsApi.courts.list(id),
        tournamentsApi.teams.list(id),
        tournamentsApi.matches.list(id),
      ]);
      tournament.value = t;
      ageCategories.value = ages;
      categories.value = cats;
      courts.value = crts;
      teams.value = tms;
      matches.value = mts;
    } catch (e) {
      error.value = e instanceof Error ? e.message : "Yükleme hatası";
    } finally {
      loading.value = false;
    }
  }

  function tId(): number {
    if (tournament.value == null) throw new Error("tournament not loaded");
    return tournament.value.id;
  }

  async function refreshMatches(): Promise<void> {
    matches.value = await tournamentsApi.matches.list(tId());
  }

  /* --------------------------------------------------------------- tournament */
  async function saveTournament(
    body: import("../types").Tournament,
  ): Promise<void> {
    saving.value = true;
    try {
      tournament.value = await tournamentsApi.update(body);
    } finally {
      saving.value = false;
    }
  }

  /* --------------------------------------------------------------- age categories */
  async function addAgeCategory(
    body: Omit<AgeCategory, "id">,
  ): Promise<AgeCategory> {
    const row = await tournamentsApi.ageCategories.add(body);
    ageCategories.value = [...ageCategories.value, row];
    return row;
  }

  /* --------------------------------------------------------------- categories */
  async function saveCategory(
    form: CategoryFormModel,
    editing: Category | null,
  ): Promise<void> {
    saving.value = true;
    try {
      if (editing) {
        const updated = { ...editing, ...fromCategoryForm(form) };
        await tournamentsApi.categories.update(updated);
      } else {
        await tournamentsApi.categories.add(tId(), {
          ...fromCategoryForm(form),
          order: categories.value.length,
        });
      }
      categories.value = await tournamentsApi.categories.list(tId());
    } finally {
      saving.value = false;
    }
  }

  /** Tek kategoriyi günceller (örn. Schedule'da format değişimi). */
  async function updateCategory(cat: Category): Promise<void> {
    await tournamentsApi.categories.update(cat);
    categories.value = await tournamentsApi.categories.list(tId());
  }

  async function removeCategory(cat: Category): Promise<void> {
    await tournamentsApi.matches.clearCategory(cat.id);
    await tournamentsApi.categories.remove(cat.id);
    // bu kategoriye atanmış takımların atamasını kaldır
    for (const t of teams.value.filter((t) => t.category_id === cat.id)) {
      await tournamentsApi.teams.update({
        ...t,
        category_id: null,
        group: null,
      });
    }
    categories.value = await tournamentsApi.categories.list(tId());
    teams.value = await tournamentsApi.teams.list(tId());
    await refreshMatches();
  }

  /* --------------------------------------------------------------- courts */
  async function saveCourt(
    form: CourtFormModel,
    editing: Court | null,
  ): Promise<void> {
    saving.value = true;
    try {
      if (editing) {
        await tournamentsApi.courts.update({
          ...editing,
          ...fromCourtForm(form),
        });
      } else {
        await tournamentsApi.courts.add(tId(), fromCourtForm(form));
      }
      courts.value = await tournamentsApi.courts.list(tId());
    } finally {
      saving.value = false;
    }
  }

  async function removeCourt(court: Court): Promise<void> {
    await tournamentsApi.courts.remove(court.id);
    courts.value = await tournamentsApi.courts.list(tId());
  }

  /* --------------------------------------------------------------- teams */
  async function loadTeamDetail(id: number): Promise<void> {
    const fresh = await tournamentsApi.teams.getById(id);
    const idx = teams.value.findIndex((t) => t.id === id);
    if (idx !== -1) {
      teams.value[idx] = fresh;
    } else {
      teams.value.push(fresh);
    }
  }

  async function saveTeam(
    form: TeamFormModel,
    editing: Team | null,
  ): Promise<void> {
    saving.value = true;
    try {
      if (editing) {
        await tournamentsApi.teams.update({
          ...editing,
          ...fromTeamForm(form),
        });
      } else {
        await tournamentsApi.teams.add(tId(), fromTeamForm(form));
      }
      teams.value = await tournamentsApi.teams.list(tId());
    } finally {
      saving.value = false;
    }
  }

  async function updateTeamRoster(
    team: Team,
    role: "player" | "coach",
    members: import("../types").RosterMember[],
  ): Promise<void> {
    const updated: Team = {
      ...team,
      players: role === "player" ? members : team.players,
      coaches: role === "coach" ? members : team.coaches,
    };
    await tournamentsApi.teams.update(updated);
    teams.value = await tournamentsApi.teams.list(tId());
  }

  /** Tek kadro üyesini takımdan çıkarır (oyuncu veya antrenör). */
  async function removeRosterMember(
    team: Team,
    role: "player" | "coach",
    member: import("../types").RosterMember,
  ): Promise<void> {
    const without = (list: import("../types").RosterMember[]) =>
      list.filter((m) => m.id !== member.id);
    const updated: Team = {
      ...team,
      players: role === "player" ? without(team.players) : team.players,
      coaches: role === "coach" ? without(team.coaches) : team.coaches,
    };
    await tournamentsApi.teams.update(updated);
    teams.value = await tournamentsApi.teams.list(tId());
  }

  async function removeTeam(team: Team): Promise<void> {
    await tournamentsApi.teams.remove(team.id);
    teams.value = await tournamentsApi.teams.list(tId());
    await refreshMatches();
  }

  /** Tek takıma grup harfi atar ("Группы" sekmesi); yeni grubun sonuna ekler. */
  async function assignTeamGroup(
    team: Team,
    group: string | null,
  ): Promise<void> {
    // Grup harfini backend'e yaz; grup içi sırayı (frontend) güncelle: yeni
    // grubun sonuna ekle, atama kalkarsa sıra girdisini sil.
    const next = { ...teamOrder.value };
    if (group == null) {
      delete next[team.id];
    } else {
      next[team.id] = teams.value.filter(
        (t) =>
          t.category_id === team.category_id &&
          t.group === group &&
          t.id !== team.id,
      ).length;
    }
    teamOrder.value = next;
    persistTeamOrder();
    await tournamentsApi.teams.update({ ...team, group });
    teams.value = await tournamentsApi.teams.list(tId());
  }

  /**
   * Takımı kendi grubunda `targetTeamId`'nin bulunduğu konuma taşır (sürükle-
   * bırak yeniden sıralama). Sıra frontend'te (teamOrder) tutulur; grubu 0..n-1
   * yeniden indeksler. Farklı gruptaki hedef yok sayılır (grup ataması
   * assignTeamGroup ile yapılır). Backend'e istek yok — anında uygulanır.
   */
  function reorderTeamInGroup(team: Team, targetTeamId: number): void {
    if (team.id === targetTeamId || team.group == null) return;
    const target = teams.value.find((t) => t.id === targetTeamId);
    if (!target || target.group !== team.group) return;

    const groupTeams = teamsFor(team.category_id as number).filter(
      (t) => t.group === team.group,
    );
    const from = groupTeams.findIndex((t) => t.id === team.id);
    const to = groupTeams.findIndex((t) => t.id === targetTeamId);
    if (from < 0 || to < 0) return;

    const reordered = [...groupTeams];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);

    const next = { ...teamOrder.value };
    reordered.forEach((t, i) => (next[t.id] = i));
    teamOrder.value = next;
    persistTeamOrder();
  }

  /** Kategori takımlarını gruplara rastgele dağıtır. */
  async function randomizeGroups(category: Category): Promise<void> {
    const n = Math.max(1, category.format_config?.groups ?? 2);
    const catTeams = teams.value.filter((t) => t.category_id === category.id);
    const shuffled = [...catTeams].sort(() => Math.random() - 0.5);
    saving.value = true;
    try {
      const next = { ...teamOrder.value };
      for (let i = 0; i < shuffled.length; i++) {
        await tournamentsApi.teams.update({
          ...shuffled[i],
          group: GROUP_LETTERS[i % n],
        });
        next[shuffled[i].id] = Math.floor(i / n);
      }
      teamOrder.value = next;
      persistTeamOrder();
      teams.value = await tournamentsApi.teams.list(tId());
    } finally {
      saving.value = false;
    }
  }

  /** Kategori takımlarını gruplara böler: atanmışsa ona göre, değilse otomatik. */
  function buildGroupArrays(category: Category): number[][] {
    const n = Math.max(1, category.format_config?.groups ?? 2);
    // teamsFor grup + el ile sıraya göre dizili — seeding manuel sırayı izler.
    const catTeams = teamsFor(category.id);
    const assigned = catTeams.filter((t) => t.group);
    if (assigned.length >= 2) {
      const map = new Map<string, number[]>();
      for (const t of catTeams) {
        if (!t.group) continue;
        if (!map.has(t.group)) map.set(t.group, []);
        map.get(t.group)!.push(t.id);
      }
      return [...map.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([, ids]) => ids);
    }
    return splitGroups(
      catTeams.map((t) => t.id),
      n,
    );
  }

  /* --------------------------------------------------------------- matches */
  async function saveMatch(
    form: MatchFormModel,
    editing: Match | null,
  ): Promise<void> {
    saving.value = true;
    try {
      if (editing) {
        await tournamentsApi.matches.update({
          ...editing,
          ...fromMatchForm(form),
        });
      } else {
        await tournamentsApi.matches.add(tId(), {
          ...fromMatchForm(form),
          round_index: null,
          slot: null,
          status: "scheduled",
          home_score: null,
          away_score: null,
          forfeit: null,
          period_scores: null,
          next_match_id: null,
          next_slot: null,
          loser_next_match_id: null,
          loser_next_slot: null,
        });
      }
      await refreshMatches();
    } finally {
      saving.value = false;
    }
  }

  async function removeMatch(match: Match): Promise<void> {
    await tournamentsApi.matches.remove(match.id);
    await refreshMatches();
  }

  /** Kategori maçlarını + format_config'i sıfırlar; takımlar ve kategori kalır. */
  async function resetCategoryFixtures(cat: Category): Promise<void> {
    saving.value = true;
    try {
      await tournamentsApi.matches.clearCategory(cat.id);
      for (const t of teams.value.filter(
        (t) => t.category_id === cat.id && t.group,
      )) {
        await tournamentsApi.teams.update({ ...t, group: null });
      }
      await tournamentsApi.categories.update({
        ...cat,
        format: "league",
        format_config: {},
      });
      categories.value = await tournamentsApi.categories.list(tId());
      teams.value = await tournamentsApi.teams.list(tId());
      await refreshMatches();
    } finally {
      saving.value = false;
    }
  }

  /** Fikstür üretimi — utils saf hesap, store id atama/persist orkestrasyonu. */
  async function generateFixtures(category: Category): Promise<GenerateResult> {
    const teamIds = teams.value
      .filter((t) => t.category_id === category.id)
      .map((t) => t.id);
    const cfg = category.format_config ?? {};

    let drafts: DraftMatch[] = [];
    if (category.format === "league" || category.format === "round_robin") {
      drafts = generateRoundRobin(teamIds, { legs: cfg.legs ?? 1 });
    } else if (category.format === "single_elim") {
      drafts = expandKOLegs(
        generateSingleElim(teamIds, {
          seeded: cfg.seeded,
          third_place: cfg.third_place,
          placement_fifth: cfg.placement_fifth,
        }),
        (cfg.ko_legs ?? 1) as 1 | 2 | 3,
      );
    } else if (
      category.format === "group_stage" ||
      category.format === "group_playoff"
    ) {
      // Gruplar "Группы" sekmesinde atanır; atanmamışsa otomatik dağıtılır.
      drafts = generateGroupMatches(buildGroupArrays(category), {
        legs: cfg.legs ?? 1,
      });
    } else {
      return { ok: false, reason: "unsupported" };
    }

    if (!drafts.length) return { ok: false, reason: "not_enough_teams" };

    saving.value = true;
    try {
      await tournamentsApi.matches.generateForCategory(
        tId(),
        category.id,
        drafts,
      );
      await refreshMatches();
      return { ok: true, count: drafts.length };
    } finally {
      saving.value = false;
    }
  }

  /**
   * group_playoff: grup maçları bitmeden KO bracket iskeletini üretir.
   * Takım ID'leri null — gruplar bitince seedPlayoff gerçek ID'leri doldurur.
   */
  async function generateKOStructure(
    category: Category,
  ): Promise<GenerateResult> {
    const cfg = category.format_config ?? {};
    const n = (cfg.groups ?? 2) * (cfg.qualifiers_per_group ?? 2);
    if (n < 2) return { ok: false, reason: "not_enough_teams" };

    // Sahte ID'lerle bracket oluştur, sonra null'a çevir
    const fakeIds = Array.from({ length: n }, (_, i) => -(i + 1));
    const koL = (cfg.ko_legs ?? 1) as 1 | 2 | 3;
    const rawDrafts = expandKOLegs(
      generateSingleElim(fakeIds, {
        seeded: true,
        third_place: cfg.third_place ?? true,
      }),
      koL,
    );
    const drafts: DraftMatch[] = rawDrafts.map((d) => ({
      ...d,
      home_team_id: null,
      away_team_id: null,
    }));

    // Yerleştirme (5./7.lik) maçlarını boş iskelet olarak ekle; gruplar bitince
    // partialSeedPlayoff takımları doldurur. KO bracket 3.lük'ü kendi üretir.
    drafts.push(...placementSkeletonDrafts(cfg));

    saving.value = true;
    try {
      await tournamentsApi.matches.clearPlayoff(category.id);
      await tournamentsApi.matches.appendGenerated(tId(), category.id, drafts);
      await refreshMatches();
      return { ok: true, count: drafts.length };
    } finally {
      saving.value = false;
    }
  }

  /** Grup aşaması tamam mı (group/group_playoff için). */
  function groupsComplete(categoryId: number): boolean {
    const groupMatches = matchesFor(categoryId).filter(
      (m) => m.stage_type === "group",
    );
    return groupMatches.length > 0 && groupMatches.every((m) => isDecided(m));
  }

  /**
   * group_playoff: grup sıralamasından playoff + yerleştirme maçlarını tohumlar.
   * Çapraz eşleştirme (A1-B2, B1-A2), 3.lük + (2 grupta) 5./7. lik maçları.
   */
  async function seedPlayoff(category: Category): Promise<GenerateResult> {
    if (category.format !== "group_playoff") {
      return { ok: false, reason: "unsupported" };
    }
    if (!groupsComplete(category.id)) {
      return { ok: false, reason: "groups_incomplete" };
    }

    const cfg = category.format_config ?? {};
    const groups = groupStandingsFor(category.id).map((g) =>
      g.rows.map((r) => r.team_id),
    );
    if (groups.length < 2) return { ok: false, reason: "not_enough_teams" };

    const drafts = expandKOLegs(
      buildPlayoffDrafts(groups, {
        qualifiers: cfg.qualifiers_per_group ?? 2,
        third_place: cfg.third_place ?? true,
        placement_fifth: cfg.placement_fifth,
        placement_seventh: cfg.placement_seventh,
      }),
      (cfg.ko_legs ?? 1) as 1 | 2 | 3,
    );

    saving.value = true;
    try {
      await tournamentsApi.matches.clearPlayoff(category.id);
      await tournamentsApi.matches.appendGenerated(tId(), category.id, drafts);
      await refreshMatches();
      return { ok: true, count: drafts.length };
    } finally {
      saving.value = false;
    }
  }

  /**
   * group_playoff: tamamlanan grupların takımlarını KO bracket ilk turuna yerleştirir.
   * group_stage + third_place: tüm gruplar bitince 3.lük maçı üretir (yok ise).
   * Çapraz tohum: A1→seed0, B1→seed1, A2→seed2, B2→seed3 vb.
   * Her grup kendi içinde bitince çağrılır; diğer gruplar bitmeden de çalışır.
   */
  async function partialSeedPlayoff(category: Category): Promise<void> {
    const cfg = category.format_config ?? {};

    // group_stage + third_place: tüm gruplar bitince 3.lük maçı üret/güncelle
    if (category.format === "group_stage" && cfg.third_place) {
      const G = cfg.groups ?? 2;
      const allGroupStandings = groupStandingsFor(category.id);
      const allDone = [...Array(G).keys()].every((gi) => {
        const letter = GROUP_LETTERS[gi];
        const gms = matchesFor(category.id).filter(
          (m) => m.stage_type === "group" && m.stage_name === letter,
        );
        return gms.length > 0 && gms.every((m) => isDecided(m));
      });
      if (!allDone) return;

      // Her yer için (3.lük, 5.lik…) A[rank] vs B[rank]
      const placementRanks: number[] = cfg.placement_ranks ?? [2];
      const existing = matchesFor(category.id).filter(
        (m) => m.stage_type === "playoff",
      );
      const newDrafts: DraftMatch[] = [];
      for (const rank of placementRanks) {
        const rankIdx = rank - 1;
        for (let gi = 0; gi + 1 < G; gi += 2) {
          const place = rank * G - G + 1 + gi;
          const alreadyHas = existing.some((m) => m.stage_name === `${place}`);
          if (alreadyHas) continue;
          const home =
            allGroupStandings.find((g) => g.name === GROUP_LETTERS[gi])?.rows[
              rankIdx
            ]?.team_id ?? null;
          const away =
            allGroupStandings.find((g) => g.name === GROUP_LETTERS[gi + 1])
              ?.rows[rankIdx]?.team_id ?? null;
          newDrafts.push({
            stage_type: "playoff",
            stage_name: `${place}`,
            round_index: null,
            slot: null,
            home_team_id: home,
            away_team_id: away,
            court_id: null,
            datetime: null,
            referee_ids: [],
            status: "scheduled",
            home_score: null,
            away_score: null,
            forfeit: null,
            period_scores: null,
            next_local_index: null,
            next_slot: null,
            loser_next_local_index: null,
            loser_next_slot: null,
          });
        }
      }
      if (newDrafts.length) {
        await tournamentsApi.matches.appendGenerated(
          tId(),
          category.id,
          newDrafts,
        );
      }
      return;
    }

    // 5./7.lik maçlarını KO tohumlamadan BAĞIMSIZ üret/güncelle — aşağıdaki
    // "KO ilk turu yok" erken çıkışına takılmasın diye tohumlamadan önce.
    await syncGroupPlayoffPlacements(category, cfg);

    const G = cfg.groups ?? 2;
    const Q = cfg.qualifiers_per_group ?? 2;
    const totalSeeds = G * Q;
    if (totalSeeds < 2) return;

    // KO bracket ilk turu (round_index === 0, grup dışı), slot'a göre sıralı.
    // ko_legs > 1 ise aynı slot'ta birden fazla maç bulunabilir; hepsini seed'leyeceğiz.
    const koFirstRoundAll = matchesFor(category.id)
      .filter((m) => m.stage_type !== "group" && m.round_index === 0)
      .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
    if (koFirstRoundAll.length === 0) return;

    // Slot bazında grupla: Map<slot, Match[]>
    const slotMap = new Map<number, Match[]>();
    for (const m of koFirstRoundAll) {
      const s = m.slot ?? 0;
      if (!slotMap.has(s)) slotMap.set(s, []);
      slotMap.get(s)!.push(m);
    }
    // "Representative" per slot (tek element mi çok mu fark etmez — seedleme aynı)
    const koFirstRound = [...slotMap.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, ms]) => ms[0]);

    // seedOrder: ilk tur slot dizisindeki 1-indexed seed numaraları
    // [0]=match0 home, [1]=match0 away, [2]=match1 home, ...
    const bracketSize = nextPow2(totalSeeds);
    const order = seedOrder(bracketSize);
    const seedToSlot = new Map<
      number,
      { matchSlot: number; side: "home" | "away" }
    >();
    order.forEach((seed1, i) => {
      const s0 = seed1 - 1;
      if (s0 < totalSeeds) {
        seedToSlot.set(s0, {
          matchSlot: Math.floor(i / 2),
          side: i % 2 === 0 ? "home" : "away",
        });
      }
    });

    const allGroupStandings = groupStandingsFor(category.id);
    // id bazında birikimli — bir maçın hem ev hem deplasman tarafı aynı çağrıda
    // tohumlanabilir; her iki değişiklik de korunmalı (üzerine yazılmamalı).
    const changedById = new Map<number, Match>();

    for (let gi = 0; gi < G; gi++) {
      const letter = GROUP_LETTERS[gi];
      const groupMs = matchesFor(category.id).filter(
        (m) => m.stage_type === "group" && m.stage_name === letter,
      );
      if (groupMs.length === 0 || !groupMs.every((m) => isDecided(m))) continue;

      const gStandings = allGroupStandings.find((g) => g.name === letter);
      if (!gStandings) continue;

      for (let r = 0; r < Q; r++) {
        const teamId = gStandings.rows[r]?.team_id ?? null;
        if (teamId == null) continue;

        // Çapraz tohum pozisyonu: r. tur çıkışı, gi. grup
        const seedPos = r * G + gi;
        const mapping = seedToSlot.get(seedPos);
        if (!mapping) continue;

        const koMatch = koFirstRound[mapping.matchSlot];
        if (!koMatch) continue;

        // ko_legs > 1: aynı slot'taki tüm ayakları güncelle. Çift ayak numaralı
        // maçlarda ev/deplasman yer değiştirdiği için (bkz. expandKOLegs) takım
        // ayak paritesine göre doğru tarafa yazılır.
        const slotMatches = slotMap.get(koMatch.slot ?? 0) ?? [koMatch];
        for (const km of slotMatches) {
          const oddLeg = (km.leg ?? 1) % 2 === 1;
          const useHome = (mapping.side === "home") === oddLeg;
          const base = changedById.get(km.id) ?? km;
          const curLeg = useHome ? base.home_team_id : base.away_team_id;
          if (curLeg !== teamId) {
            changedById.set(km.id, {
              ...base,
              home_team_id: useHome ? teamId : base.home_team_id,
              away_team_id: useHome ? base.away_team_id : teamId,
            });
          }
        }
      }
    }

    if (changedById.size) {
      await tournamentsApi.matches.saveMany([...changedById.values()]);
    }
  }

  /**
   * group_playoff (2 grup) 5./7.lik maçlarını grup sıralamasından üretir/günceller.
   * KO bracket'ten BAĞIMSIZ — grup 3./4.leri loser-link ile değil doğrudan grup
   * standings'inden gelir. TÜM gruplar bitmeden çalışmaz. İskelet varsa günceller,
   * yoksa oluşturur (eski/eksik veride bile maç ortaya çıkar). Her grup sonucu
   * sonrası çağrılır; erken çıkışlara (KO tohumlama) takılmaması için ayrı tutulur.
   */
  async function syncGroupPlayoffPlacements(
    category: Category,
    cfg: FormatConfig,
  ): Promise<void> {
    const specs = placementMatchSpecs(cfg);
    if (!specs.length) return;
    const G = cfg.groups ?? 2;
    const allGroupsDone = [...Array(G).keys()].every((gi) => {
      const gms = matchesFor(category.id).filter(
        (m) => m.stage_type === "group" && m.stage_name === GROUP_LETTERS[gi],
      );
      return gms.length > 0 && gms.every((m) => isDecided(m));
    });
    if (!allGroupsDone) return;

    const gs = groupStandingsFor(category.id);
    const updates: Match[] = [];
    const newDrafts: DraftMatch[] = [];
    for (const spec of specs) {
      const home =
        gs.find((g) => g.name === GROUP_LETTERS[0])?.rows[spec.rankIdx]
          ?.team_id ?? null;
      const away =
        gs.find((g) => g.name === GROUP_LETTERS[1])?.rows[spec.rankIdx]
          ?.team_id ?? null;
      if (home == null || away == null) continue;

      // Var olan maçı bul: yeni Rusça etiket ya da eski düz sayı ("5").
      const bare = spec.stage_name.match(/\d+/)?.[0] ?? "";
      const existing = matchesFor(category.id).find(
        (m) =>
          m.stage_type === "playoff" &&
          (m.stage_name === spec.stage_name || m.stage_name === bare),
      );
      if (existing) {
        if (
          existing.home_team_id !== home ||
          existing.away_team_id !== away ||
          existing.stage_name !== spec.stage_name
        ) {
          updates.push({
            ...existing,
            stage_name: spec.stage_name,
            home_team_id: home,
            away_team_id: away,
          });
        }
      } else {
        newDrafts.push({
          stage_type: "playoff",
          stage_name: spec.stage_name,
          round_index: null,
          slot: null,
          home_team_id: home,
          away_team_id: away,
          court_id: null,
          datetime: null,
          referee_ids: [],
          status: "scheduled",
          home_score: null,
          away_score: null,
          forfeit: null,
          period_scores: null,
          next_local_index: null,
          next_slot: null,
          loser_next_local_index: null,
          loser_next_slot: null,
        });
      }
    }
    if (newDrafts.length)
      await tournamentsApi.matches.appendGenerated(
        tId(),
        category.id,
        newDrafts,
      );
    if (updates.length) await tournamentsApi.matches.saveMany(updates);
  }

  /**
   * Maç sonucu uygular: skor/hükmen yazar, ardından bracket ilerletmesini
   * (utils/result) hesaplayıp değişen maçları kaydeder.
   */
  async function applyResult(
    match: Match,
    payload: {
      homeScore: number | null;
      awayScore: number | null;
      forfeit: Forfeit | null;
    },
  ): Promise<void> {
    saving.value = true;
    try {
      // Hükmen / sahadan çekilme: skor otomatik 20-0 (FIBA kuralı).
      let homeScore = payload.homeScore;
      let awayScore = payload.awayScore;
      if (payload.forfeit) {
        const homeWins = payload.forfeit.winner_team_id === match.home_team_id;
        homeScore = homeWins ? FORFEIT_SCORE : 0;
        awayScore = homeWins ? 0 : FORFEIT_SCORE;
      }
      const updated: Match = {
        ...match,
        status: payload.forfeit ? "forfeit" : "finished",
        home_score: homeScore,
        away_score: awayScore,
        forfeit: payload.forfeit,
      };
      await tournamentsApi.matches.update(updated);

      // Local state'i hemen güncelle — partialSeedPlayoff ve resolveAdvancements
      // matches.value'yu okur; refresh'ten önce stale kalmaması için patch ediyoruz.
      matches.value = matches.value.map((m) =>
        m.id === updated.id ? updated : m,
      );

      // Grup maçı bitince group_playoff KO bracket'ine takımları yerleştir
      if (updated.stage_type === "group") {
        const matchCat = categories.value.find(
          (c) => c.id === updated.category_id,
        );
        if (
          matchCat?.format === "group_playoff" ||
          (matchCat?.format === "group_stage" &&
            matchCat.format_config?.third_place)
        ) {
          await partialSeedPlayoff(matchCat);
        }
      }

      // KO bracket: kazananı sonraki maça ilerlet
      const catMatches = matches.value.filter(
        (m) => m.category_id === updated.category_id,
      );
      const resolved = resolveAdvancements(catMatches);
      const changed = resolved.filter((r) => {
        const o = catMatches.find((c) => c.id === r.id);
        return (
          o &&
          (o.home_team_id !== r.home_team_id ||
            o.away_team_id !== r.away_team_id)
        );
      });
      if (changed.length) await tournamentsApi.matches.saveMany(changed);

      await refreshMatches();
    } finally {
      saving.value = false;
    }
  }

  /* --------------------------------------------------------------- derived */
  const sortedCategories = computed(() =>
    [...categories.value].sort((a, b) => a.order - b.order),
  );

  function teamsFor(categoryId: number): Team[] {
    return teams.value
      .filter((t) => t.category_id === categoryId)
      .sort(
        (a, b) =>
          (a.group ?? "").localeCompare(b.group ?? "") ||
          teamOrderOf(a.id) - teamOrderOf(b.id) ||
          a.id - b.id,
      );
  }
  const unassignedTeams = computed(() =>
    teams.value.filter((t) => t.category_id == null),
  );
  /** Kategori için grup harfleri (A..N, format_config.groups kadar). */
  function groupLettersFor(category: Category): string[] {
    const n = Math.max(1, category.format_config?.groups ?? 2);
    return [...GROUP_LETTERS].slice(0, n);
  }
  /** Bir gruptaki (veya atanmamış) kategori takımları. */
  function teamsInGroup(categoryId: number, group: string | null): Team[] {
    return teams.value.filter(
      (t) => t.category_id === categoryId && (t.group ?? null) === group,
    );
  }
  function matchesFor(categoryId: number): Match[] {
    return matches.value.filter((m) => m.category_id === categoryId);
  }
  function standingsFor(categoryId: number) {
    return computeStandings(
      matchesFor(categoryId).filter((m) => m.stage_type === "group"),
      teamsFor(categoryId).map((t) => t.id),
    );
  }
  function bracketFor(categoryId: number) {
    return toBracketryData(matchesFor(categoryId), teamsFor(categoryId));
  }

  /** Grup bazlı puan tabloları (group / group_playoff). */
  function groupStandingsFor(categoryId: number) {
    const groupMatches = matchesFor(categoryId).filter(
      (m) => m.stage_type === "group",
    );
    const byGroup = new Map<string, Match[]>();
    for (const m of groupMatches) {
      const g = m.stage_name ?? "—";
      if (!byGroup.has(g)) byGroup.set(g, []);
      byGroup.get(g)!.push(m);
    }
    return [...byGroup.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, ms]) => {
        const matchTeamIds = ms
          .flatMap((m) => [m.home_team_id, m.away_team_id])
          .filter((x): x is number => x != null);
        const groupTeamIds = teamsFor(categoryId)
          .filter((t) => t.group === name)
          .map((t) => t.id);
        const teamIds = [...new Set([...matchTeamIds, ...groupTeamIds])];
        return { name, rows: computeStandings(ms, teamIds) };
      });
  }

  /** Eleme (bracket) maçları — gruplar hariç, round_index'li tur ağacı. */
  function playoffMatchesFor(categoryId: number): Match[] {
    return matchesFor(categoryId).filter(
      (m) => m.round_index != null && m.stage_type !== "group",
    );
  }
  /** Yerleştirme maçları (5./7. lik vb. — bağımsız playoff maçları). */
  function placementMatchesFor(categoryId: number): Match[] {
    return matchesFor(categoryId).filter(
      (m) => m.stage_type === "playoff" && m.round_index == null,
    );
  }
  function hasBracket(categoryId: number): boolean {
    return playoffMatchesFor(categoryId).length > 0;
  }

  /**
   * Kategori için podyum (1./2./3. takım).
   * Bracket formatları: final + bronz maçtan türetilir.
   * Lig/round_robin/group_stage: puan tablosu sıralamasından.
   */
  function podiumFor(categoryId: number): PodiumEntry[] {
    const cat = categories.value.find((c) => c.id === categoryId);
    if (!cat) return [];
    const fmt = cat.format;

    if (fmt === "single_elim" || fmt === "group_playoff") {
      const playoff = playoffMatchesFor(categoryId);
      if (!playoff.length) return [];
      // Çok ayaklı seriler: final ve bronz maçı tie olarak değerlendirilir.
      const baseName = (m: Match) =>
        (m.stage_name ?? "").replace(/\s*—\s*\d+\s*матч\s*$/i, "").trim();
      const isBronze = (m: Match) => baseName(m) === "Матч за 3-е место";
      const nonBronze = playoff.filter((m) => !isBronze(m));
      if (!nonBronze.length) return [];
      const maxRound = Math.max(...nonBronze.map((m) => m.round_index ?? 0));
      const finalLegs = nonBronze.filter((m) => m.round_index === maxRound);
      const out: PodiumEntry[] = [];
      const finalTie = [...groupTies(finalLegs).values()][0];
      if (finalTie) {
        const { winner, loser, decided } = evaluateTie(finalTie);
        if (decided && winner != null) out.push({ rank: 1, teamId: winner });
        if (decided && loser != null) out.push({ rank: 2, teamId: loser });
      }
      const bronzeTie = [...groupTies(playoff.filter(isBronze)).values()][0];
      if (bronzeTie) {
        const { winner, decided } = evaluateTie(bronzeTie);
        if (decided && winner != null) out.push({ rank: 3, teamId: winner });
      }
      return out;
    }

    // league / round_robin / group_stage → standings top 3
    const rows = standingsFor(categoryId);
    return rows
      .slice(0, 3)
      .map((r, i) => ({ rank: (i + 1) as 1 | 2 | 3, teamId: r.team_id }));
  }

  /** Kategori/turnuvanın tüm sonuçları belli mi (final + plasman + gruplar). */
  function isCategoryFinished(categoryId: number): boolean {
    const cat = categories.value.find((c) => c.id === categoryId);
    if (!cat) return false;
    return isCategoryFinishedPure(matchesFor(categoryId), cat.format);
  }

  /** Kategori bittiğinde 1..N nihai sıralama (bkz. utils/finalRanking). */
  function finalRankingFor(categoryId: number) {
    const cat = categories.value.find((c) => c.id === categoryId);
    if (!cat) return [];
    return computeFinalStandings(
      matchesFor(categoryId),
      teamsFor(categoryId),
      cat.format,
    );
  }

  function teamName(id: number | null): string {
    if (id == null) return "—";
    const t = teams.value.find((t) => t.id === id);
    return t ? pickName(t.name) : "—";
  }
  function courtName(id: number | null): string {
    if (id == null) return "—";
    const c = courts.value.find((c) => c.id === id);
    return c ? pickName(c.name) : "—";
  }
  function categoryName(id: number | null): string {
    if (id == null) return "—";
    const c = categories.value.find((c) => c.id === id);
    return c ? pickName(c.name) : "—";
  }

  const stats = computed(() => {
    const finished = matches.value.filter(
      (m) => m.status === "finished" || m.status === "forfeit",
    ).length;
    return {
      categories: categories.value.length,
      courts: courts.value.length,
      teams: teams.value.length,
      matches: matches.value.length,
      finished,
      remaining: matches.value.length - finished,
      decided: (m: Match) => getWinnerId(m) != null,
    };
  });

  return {
    // state
    tournament,
    ageCategories,
    categories,
    courts,
    teams,
    matches,
    loading,
    error,
    saving,
    // derived
    sortedCategories,
    unassignedTeams,
    stats,
    teamsFor,
    matchesFor,
    standingsFor,
    bracketFor,
    groupStandingsFor,
    playoffMatchesFor,
    placementMatchesFor,
    podiumFor,
    isCategoryFinished,
    finalRankingFor,
    hasBracket,
    groupsComplete,
    groupLettersFor,
    teamsInGroup,
    teamName,
    courtName,
    categoryName,
    // actions
    loadDetail,
    saveTournament,
    addAgeCategory,
    saveCategory,
    updateCategory,
    removeCategory,
    saveCourt,
    removeCourt,
    loadTeamDetail,
    saveTeam,
    updateTeamRoster,
    removeRosterMember,
    removeTeam,
    assignTeamGroup,
    reorderTeamInGroup,
    randomizeGroups,
    saveMatch,
    removeMatch,
    generateFixtures,
    generateKOStructure,
    seedPlayoff,
    applyResult,
    resetCategoryFixtures,
  };
});
