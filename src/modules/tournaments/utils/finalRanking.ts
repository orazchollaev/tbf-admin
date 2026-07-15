/**
 * Saf final sıralama hesabı — turnuva/kategori bittiğinde tüm takımların
 * 1..N nihai sırasını üretir. Vue/api import etmez, yan etkisi yoktur.
 *
 * Kurallar:
 * 1. Şampiyon = final galibi, 2. = final mağlubu.
 * 2. 3.lük/5.lik/7.lik maçı varsa o maçın sonucu ilgili sıraları belirler.
 * 3. Yoksa, aynı turda elenen takımlar galibiyet yüzdesi → averaj (atılan−
 *    yenilen, turnuvadaki TÜM maçlar) ile sıralanır.
 * 4. group_stage (play-off'suz): "tur" = takımın kendi grubundaki bitiş sırası.
 */

import type { Match, Team, FormatType, Standing } from "../types";
import { isDecided, groupTies, evaluateTie } from "./result";
import { computeStandings } from "./standings";

export interface FinalRankingRow {
  rank: number;
  team_id: number;
  tier_label: string;
  played: number;
  won: number;
  lost: number;
  scored: number;
  conceded: number;
  diff: number;
  win_pct: number;
}

const BRACKET_FORMATS: FormatType[] = [
  "single_elim",
  "double_elim",
  "group_playoff",
];

/**
 * Plasman maçı mı (3./5./7.lik). Ayak son eki ("— 2 матч") soyulduktan sonra
 * "…место" içeren ya da salt rakam olan stage_name'ler. Tur etiketleri
 * ("1/2 финала — 1 матч" vb.) rakam içerse de plasman DEĞİLDİR.
 */
function isPlacementMatch(m: Match): boolean {
  if (!m.stage_name) return false;
  const base = m.stage_name.replace(/\s*—\s*\d+\s*матч\s*$/i, "").trim();
  return /мест/i.test(base) || /^\d+$/.test(base);
}

function roundLabel(r: number, maxRound: number): string {
  const fromEnd = maxRound - r;
  if (fromEnd === 1) return "1/2 финала";
  if (fromEnd === 2) return "1/4 финала";
  if (fromEnd === 3) return "1/8 финала";
  return `Раунд ${r + 1}`;
}

/**
 * Kategori/turnuvanın bitip bitmediğini belirler: final maçı ve mevcut tüm
 * plasman maçları (üretilmişse) karara bağlanmış, group_playoff ise tüm
 * grup maçları da bitmiş olmalı.
 */
export function isCategoryFinished(
  matches: Match[],
  format: FormatType,
): boolean {
  if (!matches.length) return false;

  if (!BRACKET_FORMATS.includes(format)) {
    return matches.every(isDecided);
  }

  const groupMatches = matches.filter((m) => m.stage_type === "group");
  if (format === "group_playoff") {
    if (!groupMatches.length || !groupMatches.every(isDecided)) return false;
  }

  const playoff = matches.filter((m) => m.stage_type !== "group");
  const nonPlacement = playoff.filter((m) => !isPlacementMatch(m));
  if (!nonPlacement.length) return false;

  const maxRound = Math.max(...nonPlacement.map((m) => m.round_index ?? 0));
  const finalMatches = nonPlacement.filter((m) => m.round_index === maxRound);
  const finalTies = groupTies(finalMatches);
  if (!finalTies.size) return false;
  for (const legs of finalTies.values())
    if (!evaluateTie(legs).decided) return false;

  const placementTies = groupTies(playoff.filter(isPlacementMatch));
  for (const legs of placementTies.values())
    if (!evaluateTie(legs).decided) return false;
  return true;
}

/** Verilen takımlar arasından, kazanılan yüzdesi → averaj → atılan sayı ile sıralar. */
function byPerformance(
  stats: Map<number, Standing>,
): (a: number, b: number) => number {
  return (a, b) => {
    const sa = stats.get(a);
    const sb = stats.get(b);
    const wa = sa && sa.played ? sa.won / sa.played : 0;
    const wb = sb && sb.played ? sb.won / sb.played : 0;
    return (
      wb - wa ||
      (sb?.diff ?? 0) - (sa?.diff ?? 0) ||
      (sb?.scored ?? 0) - (sa?.scored ?? 0)
    );
  };
}

/**
 * Turnuva/kategori bittiğinde tüm takımların nihai (1..N) sırasını üretir.
 * `matches` kategoriye ait TÜM maçlar (grup + play-off + plasman) olmalı.
 */
export function computeFinalStandings(
  matches: Match[],
  teams: Team[],
  format: FormatType,
): FinalRankingRow[] {
  const teamIds = teams.map((t) => t.id);
  if (!teamIds.length) return [];

  const stats = new Map(
    computeStandings(matches, teamIds).map((s) => [s.team_id, s]),
  );
  const cmp = byPerformance(stats);

  const toRow = (teamId: number, tier: string): FinalRankingRow => {
    const s = stats.get(teamId);
    return {
      rank: 0,
      team_id: teamId,
      tier_label: tier,
      played: s?.played ?? 0,
      won: s?.won ?? 0,
      lost: s?.lost ?? 0,
      scored: s?.scored ?? 0,
      conceded: s?.conceded ?? 0,
      diff: s?.diff ?? 0,
      win_pct: s?.played ? s.won / s.played : 0,
    };
  };

  const rows: FinalRankingRow[] = [];
  let rank = 1;
  const push = (teamId: number, tier: string) => {
    rows.push({ ...toRow(teamId, tier), rank: rank++ });
  };

  if (!BRACKET_FORMATS.includes(format)) {
    if (format === "group_stage") {
      const byGroup = new Map<string, Team[]>();
      teams.forEach((t) => {
        const g = t.group ?? "—";
        if (!byGroup.has(g)) byGroup.set(g, []);
        byGroup.get(g)!.push(t);
      });
      const groupMatches = matches.filter((m) => m.stage_type === "group");
      const positionOf = new Map<number, number>();
      for (const [g, gTeams] of byGroup) {
        const gMatches = groupMatches.filter((m) => m.stage_name === g);
        const gIds = gTeams.map((t) => t.id);
        computeStandings(gMatches, gIds).forEach((row, i) =>
          positionOf.set(row.team_id, i),
        );
      }
      const maxPos = Math.max(
        0,
        ...teamIds.map((id) => positionOf.get(id) ?? 0),
      );
      for (let pos = 0; pos <= maxPos; pos++) {
        const tierTeams = teamIds
          .filter((id) => (positionOf.get(id) ?? 0) === pos)
          .sort(cmp);
        for (const id of tierTeams) push(id, `${pos + 1}-nji orun (grup)`);
      }
      return rows;
    }

    [...teamIds].sort(cmp).forEach((id) => push(id, "Turnir tablosy"));
    return rows;
  }

  /* ---------------------------------------------------------- bracket formatları */
  const playoff = matches.filter((m) => m.stage_type !== "group");
  const nonPlacement = playoff.filter((m) => !isPlacementMatch(m));
  if (!nonPlacement.length) return [];

  const maxRound = Math.max(...nonPlacement.map((m) => m.round_index ?? 0));

  // Eşleşmeleri (tie) grupla — çok ayaklı seriler tek sonuç verir (evaluateTie).
  const nonPlacementTies = groupTies(nonPlacement);
  const roundOfKey = (key: string) => Number(key.slice(1).split(":")[0]); // "r{R}:s{S}"
  const roundKeys = new Map<number, string[]>();
  for (const key of nonPlacementTies.keys()) {
    const r = roundOfKey(key);
    if (!roundKeys.has(r)) roundKeys.set(r, []);
    roundKeys.get(r)!.push(key);
  }

  const placementTies = [
    ...groupTies(playoff.filter(isPlacementMatch)).values(),
  ];
  const placementBaseName = (legs: Match[]): string =>
    (legs[0].stage_name ?? "").replace(/\s*—\s*\d+\s*матч\s*$/i, "").trim();
  const placementRankNum = (legs: Match[]): number => {
    const mm = placementBaseName(legs).match(/(\d+)/);
    return mm ? Number(mm[1]) : 0;
  };

  const ranked = new Set<number>();

  const finalKeys = roundKeys.get(maxRound) ?? [];
  const finalOutcome = finalKeys.length
    ? evaluateTie(nonPlacementTies.get(finalKeys[0])!)
    : null;
  if (finalOutcome?.decided) {
    const { winner, loser } = finalOutcome;
    if (winner != null && !ranked.has(winner)) {
      push(winner, "Финал");
      ranked.add(winner);
    }
    if (loser != null && !ranked.has(loser)) {
      push(loser, "Финал");
      ranked.add(loser);
    }
  }

  for (let r = maxRound - 1; r >= 0; r--) {
    const keys = roundKeys.get(r) ?? [];
    const losers = keys
      .map((k) => evaluateTie(nonPlacementTies.get(k)!))
      .filter((o) => o.decided)
      .map((o) => o.loser)
      .filter((id): id is number => id != null && !ranked.has(id));
    if (!losers.length) continue;

    const tierLabel = roundLabel(r, maxRound);

    const relevantPlacements = placementTies
      .map((legs) => ({ legs, outcome: evaluateTie(legs) }))
      .filter(({ outcome }) => {
        const { winner: w, loser: l } = outcome;
        return (
          outcome.decided &&
          w != null &&
          l != null &&
          losers.includes(w) &&
          losers.includes(l)
        );
      })
      .sort((a, b) => placementRankNum(a.legs) - placementRankNum(b.legs));

    const usedByPlacement = new Set<number>();
    for (const { legs, outcome } of relevantPlacements) {
      const label = placementBaseName(legs) || tierLabel;
      const { winner, loser } = outcome;
      if (winner != null && !ranked.has(winner)) {
        push(winner, label);
        ranked.add(winner);
        usedByPlacement.add(winner);
      }
      if (loser != null && !ranked.has(loser)) {
        push(loser, label);
        ranked.add(loser);
        usedByPlacement.add(loser);
      }
    }

    losers
      .filter((id) => !usedByPlacement.has(id))
      .sort(cmp)
      .forEach((id) => {
        push(id, tierLabel);
        ranked.add(id);
      });
  }

  // Plasman maçları KO turu kaybedenlerine bağlı DEĞİL (5./7.lik: grup 3./4.leri
  // KO'ya hiç girmedi) — yukarıdaki döngü bunları atladı. Kalan takımlar için
  // plasman maçını yer numarasına (5 → 5.-6., 7 → 7.-8.) göre uygula: galip önce.
  const remainingPlacements = placementTies
    .map((legs) => ({ legs, outcome: evaluateTie(legs) }))
    .filter(({ outcome }) => {
      const { winner: w, loser: l } = outcome;
      return (
        outcome.decided &&
        w != null &&
        l != null &&
        !ranked.has(w) &&
        !ranked.has(l)
      );
    })
    .sort((a, b) => placementRankNum(a.legs) - placementRankNum(b.legs));
  for (const { legs, outcome } of remainingPlacements) {
    const label = placementBaseName(legs);
    const { winner, loser } = outcome;
    if (winner != null && !ranked.has(winner)) {
      push(winner, label);
      ranked.add(winner);
    }
    if (loser != null && !ranked.has(loser)) {
      push(loser, label);
      ranked.add(loser);
    }
  }

  // Grup aşamasından play-off'a hiç çıkamamış, plasman maçı da olmayan takımlar.
  teamIds
    .filter((id) => !ranked.has(id))
    .sort(cmp)
    .forEach((id) => push(id, "Группа"));

  return rows;
}
