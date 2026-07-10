/**
 * Saf bracket veri dönüşümü — eleme maçlarını `bracketry` veri şekline çevirir.
 * Çok ayaklı (ko_legs>1) eşleşmeler tek bir kart olarak toplanır; her ayak için
 * bir skor sütunu gösterilir (aynı maçta iki skor). Yan etki yok.
 */

import type { Match, Team } from "../types";
import { pickName } from "../mappers";
import { evaluateTie } from "./result";

/** bracketry `Data` ile uyumlu yapı. */
export interface BracketData {
  rounds: { name: string }[];
  matches: BracketMatch[];
  contestants: Record<string, { players: { title: string }[] }>;
}

export interface BracketMatch {
  roundIndex: number;
  order: number;
  /** Stable per-tie id (`round:slot` / `float:*`), used to link feeders. */
  id: string;
  /** Id of the tie this winner advances into, or null for the final. */
  nextId: string | null;
  /** Side of `nextId` this feeds: 0 = top/home, 1 = bottom/away, null = unknown. */
  nextSlot: 0 | 1 | null;
  isBronzeMatch?: boolean;
  /** 3 = bronze (3rd place), 5/7 = placement matches shown below the main tree. */
  placementRank?: 3 | 5 | 7;
  sides: BracketSide[];
}

export interface BracketSide {
  contestantId?: string;
  scores?: { mainScore: string; isWinner?: boolean }[];
}

const PLACEMENT_RANK_SEQUENCE: (3 | 5 | 7)[] = [3, 5, 7];

/**
 * "Матч за 3-е место" / bare "5" / "7-nji orun" / "3. yer" / Turkish ordinal
 * "5.lik" — generic "is a placement match" check. Ayak son eki ("— 2 матч")
 * plasman DEĞİLDİR (tur etiketi "1/2 финала" de değil).
 */
function isPlacementName(stageName?: string | null): boolean {
  if (!stageName) return false;
  const s = stageName.replace(/\s*—\s*\d+\s*матч\s*$/i, "").trim();
  if (/^\d+$/.test(s)) return true;
  if (/\d\s*[.\-)]?\s*(lik|lık|lük|luk)/i.test(s)) return true;
  return /мест|place|orun|yer/i.test(s);
}

/** Backend `next_slot` ("home"/"away") → layout side (0 = top, 1 = bottom). */
function nextSlotOf(raw?: "home" | "away" | null): 0 | 1 | null {
  if (raw === "home") return 0;
  if (raw === "away") return 1;
  return null;
}

/** Reads an explicit placement rank (3/5/7) out of a stage_name, if present. */
function placementRankFromName(
  stageName?: string | null,
): 3 | 5 | 7 | undefined {
  if (!stageName) return undefined;
  const m = stageName.match(/([357])/);
  if (!m) return undefined;
  return Number(m[1]) as 3 | 5 | 7;
}

function roundName(r: number, maxRound: number): string {
  const fromEnd = maxRound - r;
  if (fromEnd === 0) return "Финал";
  if (fromEnd === 1) return "1/2 финала";
  if (fromEnd === 2) return "1/4 финала";
  if (fromEnd === 3) return "1/8 финала";
  return `Раунд ${r + 1}`;
}

/** Ayak numarası: `leg` alanı, yoksa stage_name son eki ("… — 2 матч"), yoksa 1. */
function legNo(m: Match): number {
  if (m.leg != null) return m.leg;
  const mm = m.stage_name?.match(/(\d+)\s*(матч|leg|aýak|oýun)/i);
  return mm ? Number(mm[1]) : 1;
}

interface LegTie {
  round_index: number;
  slot: number;
  id: string;
  nextId: string | null;
  nextSlot: 0 | 1 | null;
  homeTeamId: number | null;
  awayTeamId: number | null;
  legs: Match[];
  decided: boolean;
  winnerId: number | null;
  isPlacement: boolean;
  placementRank?: 3 | 5 | 7;
}

/**
 * Eleme (grup dışı) maçlarını eşleşmelere (tie) böler. Tek ayaklı KO'da her
 * eşleşme tek maç; 2/3 ayaklı KO'da aynı round_index + slot'u paylaşan birkaç
 * maç. Kazanan `evaluateTie` ile (ayak yer değiştirmesine duyarlı) belirlenir.
 */
function groupLegs(matches: Match[]): LegTie[] {
  const playoff = matches.filter((m) => m.stage_type !== "group");
  const positioned = playoff.filter((m) => m.round_index != null);
  // Bağımsız plasman maçları (5./7.lik) round_index/slot'suz gelebilir.
  const floating = playoff.filter(
    (m) => m.round_index == null && isPlacementName(m.stage_name),
  );

  const byKey = new Map<string, Match[]>();
  for (const m of positioned) {
    const key = `${m.round_index}:${m.slot ?? 0}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key)!.push(m);
  }

  // Her ayak id'sini kendi eşleşme anahtarına eşle — `next_match_id` (bir ayak
  // id'si) beslediği eşleşmeye çözülebilsin.
  const tieKeyOfMatch = new Map<number, string>();
  for (const [key, legs] of byKey)
    for (const l of legs) tieKeyOfMatch.set(l.id, key);

  const makeTie = (
    key: string,
    legs: Match[],
    roundIndex: number,
    slot: number,
  ): LegTie => {
    legs.sort((a, b) => legNo(a) - legNo(b));
    const first = legs[0]!;
    const outcome = evaluateTie(legs);
    const nextId =
      first.next_match_id != null
        ? (tieKeyOfMatch.get(first.next_match_id) ?? null)
        : null;
    return {
      round_index: roundIndex,
      slot,
      id: key,
      nextId,
      nextSlot: nextSlotOf(first.next_slot),
      homeTeamId: first.home_team_id,
      awayTeamId: first.away_team_id,
      legs,
      decided: outcome.decided,
      winnerId: outcome.winner,
      isPlacement: isPlacementName(first.stage_name),
      placementRank: isPlacementName(first.stage_name)
        ? placementRankFromName(first.stage_name)
        : undefined,
    };
  };

  const ties: LegTie[] = [];
  for (const [key, legs] of byKey) {
    const first = legs[0]!;
    ties.push(makeTie(key, legs, first.round_index as number, first.slot ?? 0));
  }

  // Bağımsız plasman maçlarını son tura ekle (stage_name'e göre grupla).
  if (floating.length) {
    const maxRound = ties.length
      ? Math.max(...ties.map((t) => t.round_index))
      : 0;
    const maxSlotAtMax = ties
      .filter((t) => t.round_index === maxRound)
      .reduce((mx, t) => Math.max(mx, t.slot), 0);
    const byName = new Map<string, Match[]>();
    for (const m of floating) {
      const k = (m.stage_name ?? "")
        .replace(/\s*—\s*\d+\s*матч\s*$/i, "")
        .trim()
        .toLowerCase();
      if (!byName.has(k)) byName.set(k, []);
      byName.get(k)!.push(m);
    }
    const groups = [...byName.values()].sort(
      (a, b) =>
        (placementRankFromName(a[0]!.stage_name) ?? 99) -
        (placementRankFromName(b[0]!.stage_name) ?? 99),
    );
    let extraSlot = maxSlotAtMax + 1;
    for (const legs of groups) {
      ties.push(makeTie(`float:${legs[0]!.id}`, legs, maxRound, extraSlot++));
    }
  }

  // Konumsal geri dönüş: son turdaki en küçük slot Final'dir; aynı turdaki
  // fazlalıklar plasman maçlarıdır (3., sonra 5., 7.…) — stage_name rakam
  // taşımasa bile.
  if (ties.length) {
    const maxRound = Math.max(...ties.map((t) => t.round_index));
    const lastRound = ties.filter((t) => t.round_index === maxRound);
    if (lastRound.length > 1) {
      const finalSlot = Math.min(...lastRound.map((t) => t.slot));
      const extras = lastRound
        .filter((t) => t.slot !== finalSlot)
        .sort((a, b) => a.slot - b.slot);
      const usedRanks = new Set(
        extras.map((t) => t.placementRank).filter(Boolean) as (3 | 5 | 7)[],
      );
      let seqIdx = 0;
      for (const t of extras) {
        t.isPlacement = true;
        if (!t.placementRank) {
          while (
            seqIdx < PLACEMENT_RANK_SEQUENCE.length &&
            usedRanks.has(PLACEMENT_RANK_SEQUENCE[seqIdx])
          )
            seqIdx++;
          t.placementRank = PLACEMENT_RANK_SEQUENCE[seqIdx];
          usedRanks.add(t.placementRank);
          seqIdx++;
        }
      }
    }
  }
  return ties;
}

/**
 * Bir takımın eşleşme boyunca (ayaklar yer değiştirse bile) tüm skorlarını
 * toplar — takımı her ayakta bulunduğu tarafa (home/away) göre izler.
 */
function tieSide(
  teamId: number | null,
  legs: Match[],
  tbdId?: string,
): BracketSide {
  if (teamId == null) return tbdId ? { contestantId: tbdId } : { scores: [] };
  const scores: { mainScore: string; isWinner?: boolean }[] = [];
  for (const l of legs) {
    let my: number | null = null;
    let opp: number | null = null;
    if (l.home_team_id === teamId) {
      my = l.home_score;
      opp = l.away_score;
    } else if (l.away_team_id === teamId) {
      my = l.away_score;
      opp = l.home_score;
    } else continue;
    if (my == null) continue;
    scores.push({ mainScore: String(my), isWinner: opp != null && my > opp });
  }
  return { contestantId: String(teamId), scores };
}

/**
 * Eleme maçlarından bracketry verisi üretir. Çok ayaklı eşleşmeler tek düğüm
 * (kart) olur, ayak başına bir skor sütunuyla. 3.lük maçı `isBronzeMatch`.
 */
export function toBracketryData(matches: Match[], teams: Team[]): BracketData {
  const ties = groupLegs(matches);
  if (!ties.length) return { rounds: [], matches: [], contestants: {} };

  const maxRound = Math.max(...ties.map((t) => t.round_index));
  const rounds = Array.from({ length: maxRound + 1 }, (_, r) => ({
    name: roundName(r, maxRound),
  }));

  const contestants: BracketData["contestants"] = {};
  teams.forEach((t) => {
    contestants[String(t.id)] = { players: [{ title: pickName(t.name) }] };
  });

  let tbdCounter = 0;
  // Ana ağaç, bronz maçı ve 5./7. mini-ağacı her tur için kendi boşluksuz
  // `order` sayacına ihtiyaç duyar (layout'un order*2/order*2+1 besleme
  // matematiği bozulmasın).
  const orderByRound = new Map<number, number>();
  const orderByBronzeRound = new Map<number, number>();
  const orderByPlacementRound = new Map<number, number>();

  const bMatches: BracketMatch[] = [...ties]
    .sort((a, b) => a.round_index - b.round_index || a.slot - b.slot)
    .map((tie) => {
      const r = tie.round_index;
      const counterMap =
        tie.placementRank === 3
          ? orderByBronzeRound
          : tie.placementRank === 5 || tie.placementRank === 7
            ? orderByPlacementRound
            : orderByRound;
      const order = counterMap.get(r) ?? 0;
      counterMap.set(r, order + 1);

      const homeTbd =
        tie.homeTeamId == null ? `tbd_${tbdCounter++}` : undefined;
      const awayTbd =
        tie.awayTeamId == null ? `tbd_${tbdCounter++}` : undefined;
      if (homeTbd) contestants[homeTbd] = { players: [{ title: "TBD" }] };
      if (awayTbd) contestants[awayTbd] = { players: [{ title: "TBD" }] };

      return {
        roundIndex: r,
        order,
        id: tie.id,
        nextId: tie.nextId,
        nextSlot: tie.nextSlot,
        ...(tie.isPlacement
          ? {
              isBronzeMatch: tie.placementRank === 3,
              placementRank: tie.placementRank,
            }
          : {}),
        sides: [
          tieSide(tie.homeTeamId, tie.legs, homeTbd),
          tieSide(tie.awayTeamId, tie.legs, awayTbd),
        ],
      };
    });

  return { rounds, matches: bMatches, contestants };
}
