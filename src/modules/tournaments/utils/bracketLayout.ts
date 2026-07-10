/**
 * Pure bracket-tree layout: turns `BracketData` (rounds/matches from
 * `toBracketryData`) into absolute x/y positions + connector segments, with
 * no DOM/Vue dependency. Replaces the layout engine the `bracketry` library
 * used to provide internally.
 *
 * Vertical placement is driven by the real feeder graph (`nextId`/`nextSlot`):
 * each match sits in a complete-binary-tree band derived from its parent, which
 * reproduces the clean power-of-two layout exactly *and* handles byes (6 teams
 * etc.), where index arithmetic (`2*mi`) would misalign connectors. Falls back
 * to even slot division when a section carries no usable feeder links.
 */
import type { BracketData, BracketMatch } from "./bracket";

export interface BracketLayoutOptions {
  matchWidth?: number;
  matchHeight?: number;
  columnGap?: number;
  rowGap?: number;
  sectionGap?: number;
}

const DEFAULTS: Required<BracketLayoutOptions> = {
  matchWidth: 220,
  matchHeight: 56,
  columnGap: 44,
  rowGap: 22,
  sectionGap: 48,
};

export interface BracketNode {
  match: BracketMatch;
  x: number;
  y: number;
}

export interface BracketConnector {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface BracketSection {
  columns: { x: number; name: string }[];
  nodes: BracketNode[];
  connectors: BracketConnector[];
  width: number;
  height: number;
}

export interface BracketLayout {
  matchWidth: number;
  matchHeight: number;
  main: BracketSection;
  /** 3rd-place match: in the semifinal column, in the gap between the semis. */
  bronze: BracketNode | null;
  /** Short horizontal stub linking the bronze card's right edge to the final. */
  bronzeConnector: BracketConnector | null;
  /** 5th/7th-place matches, stacked below the main bracket. */
  placement: BracketSection | null;
  width: number;
  height: number;
}

/**
 * Lays out matches from the real feeder graph (`nextId`/`nextSlot`): each match
 * is placed in a complete-binary-tree band derived from its parent. The root
 * (final) owns the full height `[0, totalH]`; every node splits its band and
 * hands the top half to its top child and the bottom half to its bottom child.
 * A bye leaves one half empty so the present sibling keeps its correct slot.
 *
 * Connectors follow real edges only, so no match is ever double-fed or orphaned.
 * If the section carries no usable feeder links, falls back to slot division.
 */
function layoutRounds(
  matches: BracketMatch[],
  roundName: (roundIndex: number) => string,
  opts: Required<BracketLayoutOptions>,
  columnX: (roundIndex: number) => number,
  totalH: number,
): BracketSection {
  const { matchWidth, matchHeight } = opts;
  if (!matches.length)
    return { columns: [], nodes: [], connectors: [], width: 0, height: 0 };

  const byId = new Map(matches.map((m) => [m.id, m]));
  const childrenOf = new Map<string, BracketMatch[]>();
  for (const m of matches) {
    if (m.nextId != null && byId.has(m.nextId)) {
      if (!childrenOf.has(m.nextId)) childrenOf.set(m.nextId, []);
      childrenOf.get(m.nextId)!.push(m);
    }
  }

  // Without any feeder edges the graph is unusable (single matches, or legacy
  // data missing next_match_id) — fall back to even slot division per round.
  if (!childrenOf.size)
    return layoutBySlotDivision(matches, roundName, opts, columnX, totalH);

  // Top child first: prefer an unambiguous nextSlot, else gapless order (which
  // is already slot-ascending), so the top/bottom split is deterministic.
  const sortKids = (kids: BracketMatch[]): BracketMatch[] =>
    [...kids].sort((a, b) => {
      if (a.nextSlot != null && b.nextSlot != null && a.nextSlot !== b.nextSlot)
        return a.nextSlot - b.nextSlot;
      return a.order - b.order;
    });

  const centerYOf = new Map<string, number>();
  const assign = (node: BracketMatch, top: number, bottom: number): void => {
    centerYOf.set(node.id, (top + bottom) / 2);
    const kids = sortKids(childrenOf.get(node.id) ?? []);
    if (kids.length === 0) return;
    if (kids.length === 1) {
      // A single feeder means the other side is a bye. Keep it in its own half
      // when known, else run it straight across the parent's full band.
      const k = kids[0]!;
      if (k.nextSlot === 0) assign(k, top, (top + bottom) / 2);
      else if (k.nextSlot === 1) assign(k, (top + bottom) / 2, bottom);
      else assign(k, top, bottom);
      return;
    }
    const h = (bottom - top) / kids.length;
    kids.forEach((k, i) => assign(k, top + i * h, top + (i + 1) * h));
  };

  // Roots = matches that feed nothing in this section (the final; normally one).
  const roots = matches.filter((m) => m.nextId == null || !byId.has(m.nextId));
  const rootH = totalH / Math.max(1, roots.length);
  roots.forEach((root, i) => assign(root, i * rootH, (i + 1) * rootH));

  // Any node the graph didn't reach (disconnected data) — spread by round so it
  // never collapses to y=0.
  const byRound = new Map<number, BracketMatch[]>();
  for (const m of matches) {
    if (!byRound.has(m.roundIndex)) byRound.set(m.roundIndex, []);
    byRound.get(m.roundIndex)!.push(m);
  }
  for (const [, group] of byRound) {
    const orphans = group
      .filter((m) => !centerYOf.has(m.id))
      .sort((a, b) => a.order - b.order);
    const slot = totalH / group.length;
    group
      .sort((a, b) => a.order - b.order)
      .forEach((m, mi) => {
        if (orphans.includes(m)) centerYOf.set(m.id, slot * mi + slot / 2);
      });
  }

  const nodes: BracketNode[] = matches.map((m) => ({
    match: m,
    x: columnX(m.roundIndex),
    y: (centerYOf.get(m.id) ?? totalH / 2) - matchHeight / 2,
  }));

  const connectors: BracketConnector[] = [];
  for (const m of matches) {
    if (m.nextId == null) continue;
    const parent = byId.get(m.nextId);
    if (!parent) continue;
    const childRight = columnX(m.roundIndex) + matchWidth;
    const parentX = columnX(parent.roundIndex);
    if (parentX <= childRight) continue;
    const midX = (childRight + parentX) / 2;
    const cy = centerYOf.get(m.id) ?? totalH / 2;
    const py = centerYOf.get(parent.id) ?? totalH / 2;
    connectors.push({ x1: childRight, y1: cy, x2: midX, y2: cy });
    if (cy !== py) connectors.push({ x1: midX, y1: cy, x2: midX, y2: py });
    connectors.push({ x1: midX, y1: py, x2: parentX, y2: py });
  }

  const rounds = [...byRound.keys()].sort((a, b) => a - b);
  const columns = rounds.map((r) => ({ x: columnX(r), name: roundName(r) }));
  const width = nodes.length
    ? Math.max(...nodes.map((n) => n.x + matchWidth))
    : 0;
  const height = nodes.length
    ? Math.max(...nodes.map((n) => n.y + matchHeight))
    : 0;
  return { columns, nodes, connectors, width, height };
}

/**
 * Legacy layout: spreads each round evenly across `totalH` and links match `ci`
 * to feeders `2*ci`/`2*ci+1`. Correct only for clean power-of-two draws; used
 * as a fallback when feeder links (`nextId`) are absent.
 */
function layoutBySlotDivision(
  matches: BracketMatch[],
  roundName: (roundIndex: number) => string,
  opts: Required<BracketLayoutOptions>,
  columnX: (roundIndex: number) => number,
  totalH: number,
): BracketSection {
  const { matchWidth, matchHeight } = opts;
  const byRound = new Map<number, BracketMatch[]>();
  for (const m of matches) {
    if (!byRound.has(m.roundIndex)) byRound.set(m.roundIndex, []);
    byRound.get(m.roundIndex)!.push(m);
  }
  const rounds = [...byRound.keys()].sort((a, b) => a - b);
  const minRound = rounds[0]!;
  for (const r of rounds) byRound.get(r)!.sort((a, b) => a.order - b.order);

  const centerY = (r: number, mi: number): number => {
    const slot = totalH / byRound.get(r)!.length;
    return slot * mi + slot / 2;
  };

  const nodes: BracketNode[] = [];
  for (const r of rounds) {
    const x = columnX(r);
    byRound
      .get(r)!
      .forEach((m, mi) =>
        nodes.push({ match: m, x, y: centerY(r, mi) - matchHeight / 2 }),
      );
  }

  const connectors: BracketConnector[] = [];
  for (let ri = minRound; ri < rounds[rounds.length - 1]!; ri++) {
    const cur = byRound.get(ri);
    const next = byRound.get(ri + 1);
    if (!cur || !next) continue;
    const feederRightX = columnX(ri) + matchWidth;
    const nextX = columnX(ri + 1);
    const midX = (feederRightX + nextX) / 2;
    next.forEach((_m, ci) => {
      const nextMidY = centerY(ri + 1, ci);
      const feederIdx = [ci * 2, ci * 2 + 1].filter((i) => i < cur.length);
      const feederYs = feederIdx.map((i) => centerY(ri, i));
      for (const fy of feederYs)
        connectors.push({ x1: feederRightX, y1: fy, x2: midX, y2: fy });
      if (feederYs.length === 2) {
        connectors.push({
          x1: midX,
          y1: Math.min(...feederYs),
          x2: midX,
          y2: Math.max(...feederYs),
        });
      }
      connectors.push({ x1: midX, y1: nextMidY, x2: nextX, y2: nextMidY });
    });
  }

  const columns = rounds.map((r) => ({ x: columnX(r), name: roundName(r) }));
  const width = nodes.length
    ? Math.max(...nodes.map((n) => n.x + matchWidth))
    : 0;
  const height = nodes.length
    ? Math.max(...nodes.map((n) => n.y + matchHeight))
    : 0;
  return { columns, nodes, connectors, width, height };
}

export function computeBracketLayout(
  data: BracketData,
  options: BracketLayoutOptions = {},
): BracketLayout {
  const opts = { ...DEFAULTS, ...options };
  const { matchHeight: cardH, rowGap } = opts;
  const pitch = opts.matchWidth + opts.columnGap;
  const roundName = (r: number) => data.rounds[r]?.name ?? "";

  const mainMatches = data.matches.filter((m) => !m.placementRank);
  const bronzeMatch = data.matches.find((m) => m.placementRank === 3);
  const placementMatches = data.matches.filter(
    (m) => m.placementRank === 5 || m.placementRank === 7,
  );

  const mainMinRound = mainMatches.length
    ? Math.min(...mainMatches.map((m) => m.roundIndex))
    : 0;
  const mainMaxRound = mainMatches.length
    ? Math.max(...mainMatches.map((m) => m.roundIndex))
    : 0;
  // Height is driven by the round holding the most matches (usually the first,
  // but byes can push the widest round later). The tree is spread across it.
  const roundCounts = new Map<number, number>();
  for (const m of mainMatches)
    roundCounts.set(m.roundIndex, (roundCounts.get(m.roundIndex) ?? 0) + 1);
  const baseCount = Math.max(1, ...roundCounts.values());
  const feederRound = Math.max(mainMinRound, mainMaxRound - 1);
  const feederCount = roundCounts.get(feederRound) ?? 1;

  let totalH = baseCount * cardH + (baseCount - 1) * rowGap;
  // The bronze sits in the vertical gap between the two semifinals (the
  // final's feeders). Guarantee that gap fits a card with generous margins,
  // whatever the draw size — a small base round would otherwise pack the
  // semifinals too tightly for the bronze to slot between them.
  if (bronzeMatch) {
    totalH = Math.max(totalH, feederCount * (2 * cardH + 4 * rowGap));
  }

  const columnX = (r: number) => (r - mainMinRound) * pitch;
  const main = layoutRounds(mainMatches, roundName, opts, columnX, totalH);

  // Bronze: same column as the semifinals (one left of the final), at the
  // final's row — i.e. centered in the vertical gap between the two semis.
  let bronze: BracketNode | null = null;
  // Small horizontal stub from the bronze's right edge across to the final.
  let bronzeConnector: BracketConnector | null = null;
  if (bronzeMatch && mainMatches.length) {
    const finalNode = main.nodes.find(
      (n) => n.match.roundIndex === mainMaxRound,
    );
    bronze = {
      match: bronzeMatch,
      x: columnX(feederRound),
      y: finalNode ? finalNode.y : totalH / 2 - cardH / 2,
    };
    if (finalNode) {
      const y = bronze.y + cardH / 2;
      bronzeConnector = {
        x1: bronze.x + opts.matchWidth,
        y1: y,
        x2: finalNode.x,
        y2: y,
      };
    }
  }

  // 5th/7th: their own sub-tree, stacked below the main bracket and
  // horizontally centered under it.
  let placement: BracketSection | null = null;
  if (placementMatches.length) {
    const minPR = Math.min(...placementMatches.map((m) => m.roundIndex));
    const rebased = placementMatches.map((m) => ({
      ...m,
      roundIndex: m.roundIndex - minPR,
    }));
    const pr0Count = Math.max(
      1,
      rebased.filter((m) => m.roundIndex === 0).length,
    );
    const pTotalH = pr0Count * cardH + (pr0Count - 1) * rowGap;
    const section = layoutRounds(
      rebased,
      () => "",
      opts,
      (r) => r * pitch,
      pTotalH,
    );
    const mainWidth = Math.max(
      main.width,
      bronze ? bronze.x + opts.matchWidth : 0,
    );
    const xOffset = Math.max(0, (mainWidth - section.width) / 2);
    const yOffset =
      Math.max(main.height, bronze ? bronze.y + cardH : 0) +
      opts.sectionGap +
      20;
    placement = {
      columns: section.columns.map((c) => ({ ...c, x: c.x + xOffset })),
      nodes: section.nodes.map((n) => ({
        ...n,
        x: n.x + xOffset,
        y: n.y + yOffset,
      })),
      connectors: section.connectors.map((c) => ({
        x1: c.x1 + xOffset,
        y1: c.y1 + yOffset,
        x2: c.x2 + xOffset,
        y2: c.y2 + yOffset,
      })),
      width: section.width + xOffset,
      height: section.height,
    };
  }

  const width = Math.max(
    main.width,
    bronze ? bronze.x + opts.matchWidth : 0,
    placement ? placement.width : 0,
  );
  const height = Math.max(
    main.height,
    bronze ? bronze.y + cardH : 0,
    placement
      ? placement.nodes.reduce((mx, n) => Math.max(mx, n.y + cardH), 0)
      : 0,
  );

  return {
    matchWidth: opts.matchWidth,
    matchHeight: cardH,
    main,
    bronze,
    bronzeConnector,
    placement,
    width,
    height,
  };
}
