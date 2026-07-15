/**
 * Saf puan tablosu hesabı — Vue/api import etmez, yan etkisi yoktur.
 * Basketbolda beraberlik yok; kazanan skor (veya hükmen) ile belirlenir.
 * Varsayılan puanlama: galibiyet 2, mağlubiyet 1, hükmen mağlubiyet 0.
 */

import type { Match, Standing } from "../types";
import { getWinnerId, isDecided } from "./result";

export interface StandingsConfig {
  winPts?: number;
  lossPts?: number;
  forfeitLossPts?: number;
}

function blank(team_id: number): Standing {
  return {
    team_id,
    played: 0,
    won: 0,
    lost: 0,
    scored: 0,
    conceded: 0,
    diff: 0,
    points: 0,
  };
}

/**
 * Ham puan tablosu — sıralama uygulamaz. Sadece iki takımı da tabloda olan ve
 * sonucu belli maçlar sayılır (bu sayede alt küme verilince küme içi "head-to-
 * head" mini tablosu üretilebilir).
 */
function tabulate(
  matches: Match[],
  teamIds: number[],
  config: StandingsConfig = {},
): Standing[] {
  const winPts = config.winPts ?? 2;
  const lossPts = config.lossPts ?? 1;
  const forfeitLossPts = config.forfeitLossPts ?? 0;

  const table = new Map<number, Standing>();
  teamIds.forEach((id) => table.set(id, blank(id)));

  for (const m of matches) {
    if (m.home_team_id == null || m.away_team_id == null) continue;
    if (!table.has(m.home_team_id) || !table.has(m.away_team_id)) continue;
    if (!isDecided(m)) continue;

    const home = table.get(m.home_team_id) as Standing;
    const away = table.get(m.away_team_id) as Standing;
    const hs = m.home_score ?? 0;
    const as = m.away_score ?? 0;

    home.played += 1;
    away.played += 1;
    home.scored += hs;
    home.conceded += as;
    away.scored += as;
    away.conceded += hs;

    const winnerId = getWinnerId(m);
    if (winnerId == null) continue;
    const loser = winnerId === m.home_team_id ? away : home;
    const winner = winnerId === m.home_team_id ? home : away;

    winner.won += 1;
    winner.points += winPts;
    loser.lost += 1;
    loser.points += m.status === "forfeit" ? forfeitLossPts : lossPts;
  }

  const rows = [...table.values()];
  rows.forEach((r) => {
    r.diff = r.scored - r.conceded;
  });
  return rows;
}

/**
 * Verilen takım id'leri için puan tablosu üretir (0 maç oynamışlar dahil).
 * Sadece iki takımı da dolu ve sonucu olan maçlar sayılır.
 *
 * Sıralama: puan → (puan eşitse) küme içi karşılıklı maçlar (head-to-head:
 * h2h puan → h2h averaj → h2h atılan) → genel averaj → genel atılan. FIBA
 * kuralı: puanı eşit takımlar önce kendi aralarındaki sonuçlara göre dizilir.
 */
export function computeStandings(
  matches: Match[],
  teamIds: number[],
  config: StandingsConfig = {},
): Standing[] {
  const rows = tabulate(matches, teamIds, config);

  // Puana göre kümele; her kümeyi (≥2 takım) küme içi maçlarla yeniden sırala.
  const byPoints = new Map<number, Standing[]>();
  for (const r of rows) {
    if (!byPoints.has(r.points)) byPoints.set(r.points, []);
    byPoints.get(r.points)!.push(r);
  }

  const sorted: Standing[] = [];
  for (const pts of [...byPoints.keys()].sort((a, b) => b - a)) {
    const cluster = byPoints.get(pts) as Standing[];
    if (cluster.length <= 1) {
      sorted.push(...cluster);
      continue;
    }
    // Küme içi mini tablo: tabulate yalnız her iki tarafı da kümede olan
    // maçları sayar (özyineleme yok — sıralama uygulanmaz).
    const clusterIds = cluster.map((r) => r.team_id);
    const mini = new Map<number, Standing>();
    for (const s of tabulate(matches, clusterIds, config))
      mini.set(s.team_id, s);

    cluster.sort((a, b) => {
      const ma = mini.get(a.team_id) as Standing;
      const mb = mini.get(b.team_id) as Standing;
      return (
        mb.points - ma.points ||
        mb.diff - ma.diff ||
        mb.scored - ma.scored ||
        b.diff - a.diff ||
        b.scored - a.scored
      );
    });
    sorted.push(...cluster);
  }
  return sorted;
}
