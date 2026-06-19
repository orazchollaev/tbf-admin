/**
 * Saf bracket veri dönüşümü — eleme maçlarını `bracketry` veri şekline çevirir.
 * Yan etki yok. İsim seçimi için saf `pickName` (mappers) kullanılır.
 */

import type { Match, Team } from "../types";
import { pickName } from "../mappers";
import { getWinnerId } from "./result";

/** bracketry `Data` ile uyumlu yapı. */
export interface BracketData {
  rounds: { name: string }[];
  matches: BracketMatch[];
  contestants: Record<string, { players: { title: string }[] }>;
}

export interface BracketMatch {
  roundIndex: number;
  order: number;
  isBronzeMatch?: boolean;
  matchStatus?: string;
  sides: BracketSide[];
}

export interface BracketSide {
  contestantId?: string;
  scores?: { mainScore: string; isWinner?: boolean }[];
}

function roundName(r: number, maxRound: number): string {
  const fromEnd = maxRound - r;
  if (fromEnd === 0) return "Финал";
  if (fromEnd === 1) return "1/2 финала";
  if (fromEnd === 2) return "1/4 финала";
  if (fromEnd === 3) return "1/8 финала";
  return `Раунд ${r + 1}`;
}

function side(
  teamId: number | null,
  score: number | null,
  win: number | null,
  tbdId?: string,
): BracketSide {
  if (teamId == null) return tbdId ? { contestantId: tbdId } : { scores: [] };
  return {
    contestantId: String(teamId),
    scores:
      score == null
        ? []
        : [{ mainScore: String(score), isWinner: win === teamId }],
  };
}

/**
 * Eleme maçlarından (round_index dolu) bracketry verisi üretir.
 * Diğer maçlar (round_index null) yok sayılır.
 */
export function toBracketryData(matches: Match[], teams: Team[]): BracketData {
  const elim = matches
    .filter((m) => m.round_index != null && m.stage_type !== "group")
    .sort(
      (a, b) =>
        (a.round_index as number) - (b.round_index as number) ||
        (a.slot ?? 0) - (b.slot ?? 0),
    );

  const maxRound = elim.reduce(
    (mx, m) => Math.max(mx, m.round_index as number),
    0,
  );

  const rounds = Array.from({ length: maxRound + 1 }, (_, r) => ({
    name: roundName(r, maxRound),
  }));

  const contestants: BracketData["contestants"] = {};
  teams.forEach((t) => {
    contestants[String(t.id)] = { players: [{ title: pickName(t.name) }] };
  });

  // Tur içi sıra (order) hesapla.
  let tbdCounter = 0;
  const orderByRound = new Map<number, number>();
  const bMatches: BracketMatch[] = elim.map((m) => {
    const r = m.round_index as number;
    const order = orderByRound.get(r) ?? 0;
    orderByRound.set(r, order + 1);
    const win = getWinnerId(m);
    const isBronze = m.stage_name === "Матч за 3-е место";

    const homeTbd = m.home_team_id == null ? `tbd_${tbdCounter++}` : undefined;
    const awayTbd = m.away_team_id == null ? `tbd_${tbdCounter++}` : undefined;
    if (homeTbd) contestants[homeTbd] = { players: [{ title: "TBD" }] };
    if (awayTbd) contestants[awayTbd] = { players: [{ title: "TBD" }] };

    return {
      roundIndex: r,
      order,
      ...(isBronze ? { isBronzeMatch: true } : {}),
      sides: [
        side(m.home_team_id, m.home_score, win, homeTbd),
        side(m.away_team_id, m.away_score, win, awayTbd),
      ],
    };
  });

  return { rounds, matches: bMatches, contestants };
}
