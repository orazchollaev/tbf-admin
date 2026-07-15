/**
 * Saf fikstür üretimi — Vue/api import etmez, yan etkisi yoktur.
 * Çıktı `DraftMatch[]` olup id/tournament/category bilgisi içermez; bunları
 * `materializeDraftMatches` bir id ayırıcı (allocator) ile gerçek `Match`'e çevirir.
 *
 * Tam desteklenen (otomatik): round robin / league, single elimination.
 * Diğer formatlar boş döner (manuel planlama) — store bunu UI ipucuna çevirir.
 */

import type { Match, StageType } from "../types";

const STAGE_LABEL: Partial<Record<StageType, string>> = {
  final: "Финал",
  semi_final: "1/2 финала",
  quarter_final: "1/4 финала",
  round_of_16: "1/8 финала",
  playoff: "Плей-офф",
  group: "Группа",
};

/** Henüz id'si olmayan maç taslağı; bracket bağlantısı dizi indeksiyle tutulur. */
export type DraftMatch = Omit<
  Match,
  | "id"
  | "tournament_id"
  | "category_id"
  | "next_match_id"
  | "loser_next_match_id"
> & {
  next_local_index?: number | null;
  loser_next_local_index?: number | null;
};

function baseDraft(p: Partial<DraftMatch>): DraftMatch {
  return {
    stage_type: "group",
    stage_name: undefined,
    round_index: null,
    slot: null,
    home_team_id: null,
    away_team_id: null,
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
    ...p,
  };
}

/* ------------------------------------------------------------- Round robin */

/**
 * Tek/çift devreli lig (circle method). Tek sayıda takımda "bye" atlanır.
 * Her maç `stage_type: "group"`; `round_index` tur numarasıdır.
 */
export function generateRoundRobin(
  teamIds: number[],
  opts: { legs?: 1 | 2 } = {},
): DraftMatch[] {
  const legs = opts.legs ?? 1;
  if (teamIds.length < 2) return [];

  const ids = [...teamIds];
  if (ids.length % 2 !== 0) ids.push(-1); // bye işaretçisi
  const n = ids.length;
  const half = n / 2;
  const rounds = n - 1;

  const drafts: DraftMatch[] = [];
  for (let leg = 0; leg < legs; leg++) {
    const rot = [...ids];
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < half; i++) {
        let home = rot[i];
        let away = rot[n - 1 - i];
        if (home === -1 || away === -1) continue; // bye — maç yok
        if (leg === 1) [home, away] = [away, home]; // 2. devrede ev sahibi değişir
        drafts.push(
          baseDraft({
            stage_type: "group",
            round_index: leg * rounds + r,
            slot: drafts.length,
            home_team_id: home,
            away_team_id: away,
          }),
        );
      }
      rot.splice(1, 0, rot.pop() as number); // ilk eleman sabit, son başa döner
    }
  }
  return drafts;
}

/* ------------------------------------------------------------- Single elimination */

export function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

/** Standart seribaşı yerleşimi: slot sırasına göre seed numaraları. */
export function seedOrder(size: number): number[] {
  let pls = [1, 2];
  const rounds = Math.log2(size);
  for (let r = 1; r < rounds; r++) {
    const sum = pls.length * 2 + 1;
    const out: number[] = [];
    for (const p of pls) {
      out.push(p);
      out.push(sum - p);
    }
    pls = out;
  }
  return pls;
}

function stageForRound(r: number, totalRounds: number): StageType {
  const fromEnd = totalRounds - 1 - r;
  if (fromEnd === 0) return "final";
  if (fromEnd === 1) return "semi_final";
  if (fromEnd === 2) return "quarter_final";
  if (fromEnd === 3) return "round_of_16";
  return "playoff";
}

/**
 * Tek eleme bracket'i. İlk tur slotları doldurulur (gerekirse bye = null),
 * sonraki turlar boş (TBD) gelir; `next_local_index`/`next_slot` kazananın
 * gideceği maçı bağlar. İsteğe bağlı 3.lük maçı eklenir.
 */
export function generateSingleElim(
  teamIds: number[],
  opts: {
    seeded?: boolean;
    third_place?: boolean;
    placement_fifth?: boolean;
  } = {},
): DraftMatch[] {
  if (teamIds.length < 2) return [];

  const size = nextPow2(teamIds.length);
  const totalRounds = Math.log2(size);

  // İlk tur slotlarına takımları yerleştir.
  const slots: (number | null)[] = new Array(size).fill(null);
  if (opts.seeded) {
    const order = seedOrder(size);
    order.forEach((seed, slot) => {
      slots[slot] = teamIds[seed - 1] ?? null;
    });
  } else {
    teamIds.forEach((id, i) => {
      slots[i] = id;
    });
  }

  // Tur başlangıç indeksleri (flat dizi).
  const roundStart: number[] = [];
  let acc = 0;
  for (let r = 0; r < totalRounds; r++) {
    roundStart.push(acc);
    acc += size / Math.pow(2, r + 1);
  }

  const drafts: DraftMatch[] = [];
  for (let r = 0; r < totalRounds; r++) {
    const count = size / Math.pow(2, r + 1);
    for (let j = 0; j < count; j++) {
      const isLast = r === totalRounds - 1;
      const nextLocal = isLast ? null : roundStart[r + 1] + Math.floor(j / 2);
      drafts.push(
        baseDraft({
          stage_type: stageForRound(r, totalRounds),
          round_index: r,
          slot: j,
          home_team_id: r === 0 ? slots[j * 2] : null,
          away_team_id: r === 0 ? slots[j * 2 + 1] : null,
          next_local_index: nextLocal,
          next_slot: isLast ? null : j % 2 === 0 ? "home" : "away",
        }),
      );
    }
  }

  // Bye'ları önce çöz; 3.lük maçını bye'lar gittikten sonra ekle.
  // Böylece 3 takım gibi tek semi-finalin olduğu durumlarda 3.lük maçı oluşmaz.
  const resolved = resolveByes(drafts);

  if (opts.third_place && totalRounds >= 2) {
    const semiRound = totalRounds - 2;
    const semis = resolved.filter((d) => d.round_index === semiRound);
    if (semis.length >= 2) {
      const tpIndex = resolved.length;
      semis[0].loser_next_local_index = tpIndex;
      semis[0].loser_next_slot = "home";
      semis[1].loser_next_local_index = tpIndex;
      semis[1].loser_next_slot = "away";
      resolved.push(
        baseDraft({
          stage_type: "final",
          stage_name: "Матч за 3-е место",
          round_index: totalRounds - 1,
          slot: 1,
        }),
      );
    }
  }

  // Havuzsuz (grup yok) direkt play-off'ta 5.lik: ilk turun (çeyrek final
  // eşdeğeri) tam 2 gerçek maçı varsa (bye'lar hariç) kaybedenler 5.lik oynar.
  if (opts.placement_fifth && totalRounds >= 3) {
    const round0 = resolved.filter((d) => d.round_index === 0);
    if (round0.length === 2) {
      const fpIndex = resolved.length;
      round0[0].loser_next_local_index = fpIndex;
      round0[0].loser_next_slot = "home";
      round0[1].loser_next_local_index = fpIndex;
      round0[1].loser_next_slot = "away";
      resolved.push(
        baseDraft({
          stage_type: "playoff",
          stage_name: "Матч за 5-е место",
        }),
      );
    }
  }

  return resolved;
}

/**
 * Round-0'daki bye maçlarını (bir taraf null, diğer taraf takım) tespit eder:
 * - Bye takımını bir sonraki tur maçına pre-fill eder.
 * - Bye maçını listeden çıkarır.
 * - Kalan maçların next_local_index / loser_next_local_index referanslarını remap eder.
 */
function resolveByes(drafts: DraftMatch[]): DraftMatch[] {
  const byeSet = new Set<number>();

  for (let i = 0; i < drafts.length; i++) {
    const d = drafts[i];
    if (d.round_index !== 0) continue;
    const homeNull = d.home_team_id == null;
    const awayNull = d.away_team_id == null;
    if (homeNull === awayNull) continue; // ikisi de null veya ikisi de dolu

    byeSet.add(i);
    const byeTeam = homeNull ? d.away_team_id! : d.home_team_id!;
    if (d.next_local_index != null) {
      const next = drafts[d.next_local_index];
      if (d.next_slot === "home") next.home_team_id = byeTeam;
      else next.away_team_id = byeTeam;
    }
  }

  if (byeSet.size === 0) return drafts;

  const kept = drafts.filter((_, i) => !byeSet.has(i));

  // Eski indeks → yeni indeks eşlemesi.
  const remap = new Map<number, number>();
  let ni = 0;
  for (let i = 0; i < drafts.length; i++) {
    if (!byeSet.has(i)) remap.set(i, ni++);
  }

  for (const d of kept) {
    if (d.next_local_index != null)
      d.next_local_index = remap.get(d.next_local_index) ?? null;
    if (d.loser_next_local_index != null)
      d.loser_next_local_index = remap.get(d.loser_next_local_index) ?? null;
  }

  return kept;
}

/* ------------------------------------------------------------- Group stage */

/** Takımları gruplara dağıtır (sıralı round-robin atama). */
export function splitGroups(teamIds: number[], groups: number): number[][] {
  const out: number[][] = Array.from({ length: groups }, () => []);
  teamIds.forEach((id, i) => out[i % groups].push(id));
  return out;
}

export const GROUP_LETTERS = "ABCDEFGH";

/**
 * Önceden gruplanmış takım listelerinden grup maçları üretir (her grup kendi
 * içinde round-robin). `stage_name` grup harfi (A, B, ...).
 */
export function generateGroupMatches(
  groups: number[][],
  opts: { legs?: 1 | 2 } = {},
): DraftMatch[] {
  const drafts: DraftMatch[] = [];
  groups.forEach((ids, gi) => {
    const sub = generateRoundRobin(ids, { legs: opts.legs ?? 1 });
    sub.forEach((d) => {
      d.stage_name = GROUP_LETTERS[gi];
      d.slot = drafts.length;
      drafts.push(d);
    });
  });
  return drafts;
}

/**
 * Grup aşaması: takımları otomatik gruplara bölüp (i % groups) grup maçları
 * üretir. group_playoff için de kullanılır; playoff sonradan tohumlanır.
 */
export function generateGroupStage(
  teamIds: number[],
  opts: { groups?: number; legs?: 1 | 2 } = {},
): DraftMatch[] {
  const groups = splitGroups(teamIds, Math.max(1, opts.groups ?? 2));
  return generateGroupMatches(groups, { legs: opts.legs });
}

/**
 * Grup sıralamasından playoff (çapraz tohum) + yerleştirme maçlarını üretir.
 * `groups`: her grubun sıralı (1. → son) takım id listesi.
 * Saf: store hem seed bu fonksiyonu paylaşır.
 */
export function buildPlayoffDrafts(
  groups: number[][],
  opts: {
    qualifiers: number;
    third_place?: boolean;
    placement_fifth?: boolean;
    placement_seventh?: boolean;
  },
): DraftMatch[] {
  const Q = Math.max(1, opts.qualifiers);
  const G = groups.length;

  // Çapraz tohum: [A1, B1, ..., A2, B2, ...]
  const seedList: number[] = [];
  for (let r = 0; r < Q; r++) {
    for (const g of groups) if (g[r] != null) seedList.push(g[r]);
  }

  const drafts = generateSingleElim(seedList, {
    seeded: true,
    third_place: opts.third_place ?? true,
  });

  // Bracket'ta yarı final yoksa (Q=1: sadece final oynanıyor) 3.lük maçı
  // generateSingleElim içinde oluşmaz — grup ikincilerinden kur.
  const bracketHasThirdPlace = seedList.length >= 4;
  const wantsThirdPlace = opts.third_place ?? true;
  const fallbackThirdPlace =
    wantsThirdPlace &&
    !bracketHasThirdPlace &&
    G === 2 &&
    groups[0].length > Q &&
    groups[1].length > Q;

  if (fallbackThirdPlace) {
    drafts.push(
      baseDraft({
        stage_type: "final",
        stage_name: "Матч за 3-е место",
        round_index: 0,
        slot: 1,
        home_team_id: groups[0][Q] ?? null,
        away_team_id: groups[1][Q] ?? null,
      }),
    );
  }

  // Yerleştirme maçları (sadece 2 grup): 5.lik ve 7.lik ayrı ayrı açılabilir.
  // 3.lük fallback ile üretildiyse (Q=1) bir sonraki sıradan başla.
  if (G === 2) {
    const minSize = Math.min(groups[0].length, groups[1].length);
    const fifthRank = fallbackThirdPlace ? Q + 1 : Q;
    const seventhRank = fifthRank + 1;

    if (opts.placement_fifth && minSize > fifthRank) {
      drafts.push(
        baseDraft({
          stage_type: "playoff",
          stage_name: `Матч за ${fifthRank * G + 1}-е место`,
          home_team_id: groups[0][fifthRank] ?? null,
          away_team_id: groups[1][fifthRank] ?? null,
        }),
      );
    }
    if (opts.placement_seventh && minSize > seventhRank) {
      drafts.push(
        baseDraft({
          stage_type: "playoff",
          stage_name: `Матч за ${seventhRank * G + 1}-е место`,
          home_team_id: groups[0][seventhRank] ?? null,
          away_team_id: groups[1][seventhRank] ?? null,
        }),
      );
    }
  }

  return drafts;
}

export interface PlacementSpec {
  /** Maçın stage_name'i — 3.lük maçı gibi Rusça etiket (ör. "Матч за 5-е место"). */
  stage_name: string;
  /** Grup sıralamasındaki 0-tabanlı satır indeksi (Q=2'de 2 = grup 3.sü). */
  rankIdx: number;
}

/**
 * group_playoff (2 grup) yerleştirme maçları: 5.lik (grup 3.leri) ve 7.lik
 * (grup 4.leri). useFormatCtx fifthRank/seventhRank ile hizalı — Q=1'de 3.lük
 * fallback rank Q'yu tükettiği için 5.lik bir sonraki sıradan başlar. G≠2'de boş.
 */
export function placementMatchSpecs(cfg: {
  groups?: number;
  qualifiers_per_group?: number;
  placement_fifth?: boolean;
  placement_seventh?: boolean;
}): PlacementSpec[] {
  const G = cfg.groups ?? 2;
  if (G !== 2) return [];
  const Q = Math.max(1, cfg.qualifiers_per_group ?? 2);
  const fifthRankIdx = Q === 1 ? Q + 1 : Q;
  const specs: PlacementSpec[] = [];
  if (cfg.placement_fifth)
    specs.push({
      stage_name: `Матч за ${fifthRankIdx * G + 1}-е место`,
      rankIdx: fifthRankIdx,
    });
  if (cfg.placement_seventh) {
    const r = fifthRankIdx + 1;
    specs.push({ stage_name: `Матч за ${r * G + 1}-е место`, rankIdx: r });
  }
  return specs;
}

/** Yerleştirme maçları için boş (TBD) taslaklar — takımlar sonra doldurulur. */
export function placementSkeletonDrafts(cfg: {
  groups?: number;
  qualifiers_per_group?: number;
  placement_fifth?: boolean;
  placement_seventh?: boolean;
}): DraftMatch[] {
  return placementMatchSpecs(cfg).map((spec) =>
    baseDraft({ stage_type: "playoff", stage_name: spec.stage_name }),
  );
}

/* ------------------------------------------------------------- Materialize */

/**
 * Tek-maçlık KO taslak listesini çok-ayaklı hâle genişletir (3.lük/5.lik/7.lik
 * plasman maçları dahil — hepsi ko_legs kadar ayak oynar).
 * koLegs=1: değişmez. koLegs=N: her eşleşme için N kopya — sadece son (karar)
 * ayak `next_local_index`/`loser_next_local_index` zincirini taşır. Çift ayak
 * numaralı kopyalarda ev/deplasman yer değiştirir; böylece aynı takım bir ayakta
 * evde bir ayakta deplasmanda görünür. İlerletme (resolveAdvancements) kazananı
 * sonraki eşleşmenin tüm ayaklarına aynı parite kuralıyla yerleştirir.
 */
export function expandKOLegs(
  drafts: DraftMatch[],
  koLegs: 1 | 2 | 3,
): DraftMatch[] {
  if (koLegs === 1) return drafts;

  const result: DraftMatch[] = [];
  // original index → new index of its last leg (the decisive one)
  const origToLast = new Map<number, number>();

  for (let origIdx = 0; origIdx < drafts.length; origIdx++) {
    const orig = drafts[origIdx];
    const legsForThis = koLegs;
    for (let leg = 1; leg <= legsForThis; leg++) {
      const isDecisive = leg === legsForThis;
      const newIdx = result.length;
      if (isDecisive) origToLast.set(origIdx, newIdx);
      const baseLabel =
        orig.stage_name ?? STAGE_LABEL[orig.stage_type] ?? orig.stage_type;
      // Çift ayakta ev/deplasman yer değiştirir (leg 2, 4, ...).
      const swap = leg % 2 === 0;
      result.push({
        ...orig,
        stage_name: `${baseLabel} — ${leg} матч`,
        leg,
        legs: legsForThis,
        home_team_id: swap ? orig.away_team_id : orig.home_team_id,
        away_team_id: swap ? orig.home_team_id : orig.away_team_id,
        next_local_index: isDecisive ? orig.next_local_index : null,
        next_slot: isDecisive ? orig.next_slot : null,
        loser_next_local_index: isDecisive ? orig.loser_next_local_index : null,
        loser_next_slot: isDecisive ? orig.loser_next_slot : null,
      });
    }
  }

  // Remap next_local_index references to point at last-leg copies
  for (const d of result) {
    if (d.next_local_index != null)
      d.next_local_index = origToLast.get(d.next_local_index) ?? null;
    if (d.loser_next_local_index != null)
      d.loser_next_local_index =
        origToLast.get(d.loser_next_local_index) ?? null;
  }

  return result;
}

/**
 * Taslakları gerçek `Match`'lere çevirir. `nextId` bir id ayırıcıdır (db/seq).
 * `next_local_index` dizi indeksini gerçek id'ye eşler.
 */
export function materializeDraftMatches(
  drafts: DraftMatch[],
  ctx: { tournament_id: number; category_id: number; nextId: () => number },
): Match[] {
  const ids = drafts.map(() => ctx.nextId());
  return drafts.map((d, i) => {
    const { next_local_index, loser_next_local_index, ...rest } = d;
    return {
      ...rest,
      id: ids[i],
      tournament_id: ctx.tournament_id,
      category_id: ctx.category_id,
      next_match_id: next_local_index == null ? null : ids[next_local_index],
      loser_next_match_id:
        loser_next_local_index == null ? null : ids[loser_next_local_index],
    };
  });
}
