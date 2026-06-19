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

/**
 * Kararı belli eleme maçlarının kazananını `next_match_id`/`next_slot` ile
 * sonraki maça yerleştirir. Saf: yeni dizi döndürür, girdiyi değiştirmez.
 */
export function resolveAdvancements(matches: Match[]): Match[] {
  const byId = new Map(matches.map((m) => [m.id, { ...m }]));
  for (const m of matches) {
    const w = getWinnerId(m);
    if (w == null) continue;

    // Kazanan -> sonraki maç
    if (m.next_match_id != null) {
      const nxt = byId.get(m.next_match_id);
      if (nxt) {
        if (m.next_slot === "home") nxt.home_team_id = w;
        else if (m.next_slot === "away") nxt.away_team_id = w;
      }
    }

    // Mağlup -> 3.lük maçı
    const l = getLoserId(m);
    if (l != null && m.loser_next_match_id != null) {
      const ln = byId.get(m.loser_next_match_id);
      if (ln) {
        if (m.loser_next_slot === "home") ln.home_team_id = l;
        else if (m.loser_next_slot === "away") ln.away_team_id = l;
      }
    }
  }
  return [...byId.values()];
}
