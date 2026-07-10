/**
 * Saf maç sonucu yardımcıları — kazanan/mağlup belirleme ve bracket ilerletme.
 * Vue/api import etmez, yan etkisi yoktur.
 */

import type { Match } from "../types";

/** Kararı belli mi (skor girilmiş ya da hükmen). */
export function isDecided(m: Match): boolean {
  if (m.status === "forfeit" && m.forfeit) return true;
  if (m.status === "bye") return true;
  return (
    m.status === "finished" && m.home_score != null && m.away_score != null
  );
}

/** Kazanan takım id'si (yoksa null). Basketbolda beraberlik olmaz. */
export function getWinnerId(m: Match): number | null {
  if (m.status === "forfeit" && m.forfeit) return m.forfeit.winner_team_id;
  if (m.status === "bye") return m.home_team_id ?? m.away_team_id ?? null;
  if (
    m.status === "finished" &&
    m.home_score != null &&
    m.away_score != null &&
    m.home_team_id != null &&
    m.away_team_id != null
  ) {
    return m.home_score > m.away_score ? m.home_team_id : m.away_team_id;
  }
  return null;
}

/** Mağlup takım id'si (yoksa null). */
export function getLoserId(m: Match): number | null {
  const w = getWinnerId(m);
  if (w == null || m.home_team_id == null || m.away_team_id == null)
    return null;
  return w === m.home_team_id ? m.away_team_id : m.home_team_id;
}

/* ============================================================= Çok ayaklı (leg) eşleşmeler */

/**
 * Bir eşleşmenin (tie) tüm ayaklarını tek anahtara indirger. Aynı turdaki
 * aynı slot'taki ayaklar tek eşleşmedir; round_index'siz bağımsız plasman
 * maçlarında ise ayak son eki ("— 2 матч") soyulmuş stage_name kullanılır.
 */
export function tieKey(m: Match): string {
  if (m.round_index != null) return `r${m.round_index}:s${m.slot ?? 0}`;
  const base = (m.stage_name ?? "")
    .replace(/\s*—\s*\d+\s*матч\s*$/i, "")
    .trim();
  return `p:${base}`;
}

/** Grup dışı maçları eşleşmelere (tie) böler; her eşleşme ayak sırasına dizilir. */
export function groupTies(matches: Match[]): Map<string, Match[]> {
  const ties = new Map<string, Match[]>();
  for (const m of matches) {
    if (m.stage_type === "group") continue;
    const k = tieKey(m);
    if (!ties.has(k)) ties.set(k, []);
    ties.get(k)!.push(m);
  }
  for (const legs of ties.values())
    legs.sort((a, b) => (a.leg ?? 1) - (b.leg ?? 1));
  return ties;
}

export interface TieOutcome {
  winner: number | null;
  loser: number | null;
  decided: boolean;
}

/**
 * Çok ayaklı bir eşleşmenin sonucunu hesaplar (saf).
 * - Kazanan: daha çok ayak kazanan; eşitse toplam sayı (averaj), o da eşitse
 *   son karara bağlanan ayağın galibi.
 * - "Kararlı" (decided): bir taraf çoğunluğu (best-of-N: >N/2) aldıysa ERKEN,
 *   ya da tüm ayaklar bittiyse. Böylece 2-0 biten best-of-3'te 3. ayak (ölü
 *   maç) beklenmez; 1-1 biten 2 ayaklı eşleşmede toplam sayıya bakılır.
 */
export function evaluateTie(legs: Match[]): TieOutcome {
  const undecided: TieOutcome = { winner: null, loser: null, decided: false };
  if (!legs.length) return undecided;

  const ids = new Set<number>();
  for (const m of legs) {
    if (m.home_team_id != null) ids.add(m.home_team_id);
    if (m.away_team_id != null) ids.add(m.away_team_id);
  }
  const parts = [...ids];
  // İki taraf da belli değil (TBD) — tek ayaklı bye dışında karar verilemez.
  if (parts.length !== 2) {
    if (legs.length === 1 && isDecided(legs[0])) {
      const w = getWinnerId(legs[0]);
      return { winner: w, loser: getLoserId(legs[0]), decided: w != null };
    }
    return undecided;
  }

  const [A, B] = parts;
  let winsA = 0;
  let winsB = 0;
  let ptsA = 0;
  let ptsB = 0;
  let decidedLegs = 0;
  for (const m of legs) {
    if (!isDecided(m)) continue;
    decidedLegs++;
    const w = getWinnerId(m);
    if (w === A) winsA++;
    else if (w === B) winsB++;
    if (m.home_score != null && m.away_score != null) {
      if (m.home_team_id === A) {
        ptsA += m.home_score;
        ptsB += m.away_score;
      } else if (m.home_team_id === B) {
        ptsB += m.home_score;
        ptsA += m.away_score;
      }
    }
  }

  const N = legs.length;
  const majority = Math.floor(N / 2) + 1;
  const decide = (): number => {
    if (winsA !== winsB) return winsA > winsB ? A : B;
    if (ptsA !== ptsB) return ptsA > ptsB ? A : B;
    for (let i = legs.length - 1; i >= 0; i--) {
      if (isDecided(legs[i])) {
        const w = getWinnerId(legs[i]);
        if (w != null) return w;
      }
    }
    return A;
  };

  if (winsA >= majority || winsB >= majority) {
    const winner = winsA >= majority ? A : B;
    return { winner, loser: winner === A ? B : A, decided: true };
  }
  if (decidedLegs >= N) {
    const winner = decide();
    return { winner, loser: winner === A ? B : A, decided: true };
  }
  return undecided;
}

/**
 * Kararı belli eşleşmelerin (tek veya çok ayaklı) kazananını `next_match_id`/
 * `next_slot` ile sonraki eşleşmenin TÜM ayaklarına yerleştirir; ayak parite-
 * sine göre ev/deplasman tarafı değişir (çift ayakta takım bir ev bir deplasman
 * görünür). Saf: yeni dizi döndürür, girdiyi değiştirmez.
 */
export function resolveAdvancements(matches: Match[]): Match[] {
  const byId = new Map(matches.map((m) => [m.id, { ...m }]));
  const ties = groupTies(matches);

  /** Hedef eşleşmenin tüm ayaklarını doğru tarafa (ayak paritesiyle) doldurur. */
  const fillTie = (target: Match, slot: "home" | "away", teamId: number) => {
    const legs = ties.get(tieKey(target)) ?? [target];
    for (const leg of legs) {
      const t = byId.get(leg.id);
      if (!t) continue;
      const oddLeg = (leg.leg ?? 1) % 2 === 1;
      const useHome = (slot === "home") === oddLeg;
      if (useHome) t.home_team_id = teamId;
      else t.away_team_id = teamId;
    }
  };

  for (const legs of ties.values()) {
    const outcome = evaluateTie(legs);
    if (!outcome.decided) continue;
    // Karar ayağı ilerletme bağlantılarını taşır (expandKOLegs son ayağa koyar).
    const rep =
      legs.find(
        (m) => m.next_match_id != null || m.loser_next_match_id != null,
      ) ?? legs[legs.length - 1];

    if (outcome.winner != null && rep.next_match_id != null && rep.next_slot) {
      const nxt = byId.get(rep.next_match_id);
      if (nxt) fillTie(nxt, rep.next_slot, outcome.winner);
    }
    if (
      outcome.loser != null &&
      rep.loser_next_match_id != null &&
      rep.loser_next_slot
    ) {
      const ln = byId.get(rep.loser_next_match_id);
      if (ln) fillTie(ln, rep.loser_next_slot, outcome.loser);
    }
  }
  return [...byId.values()];
}
