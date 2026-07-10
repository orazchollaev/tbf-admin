/**
 * Maç sıralama — tarihe göre; tarihsiz maçlar için önem sırasına göre
 * (grup → erken tur playoff'lar → yerleştirme 7 → 5 → 3 → final). Yerleştirme
 * maçları round_index'lerinden bağımsız olarak finalden hemen önce gelir
 * (5./7.lik çoğu zaman round_index'siz gelir). Yan etki yok.
 */

import type { Match } from "../types";

/**
 * Yerleştirme/3.lük maçı stage_name'den tespit eder: "3", "3-е место",
 * "3-nji orun", "3. yer" veya Türkçe sıralı biçim "5.lik".
 */
export function isPlacementName(stageName?: string | null): boolean {
  if (!stageName) return false;
  const s = stageName.trim();
  if (/^\d+$/.test(s)) return true;
  // "5.lik", "3.lük", "7-lik" — rakamı hemen izleyen Türkçe sıra eki (leg
  // ekleri eşleşmesin diye rakam zorunlu).
  if (/\d\s*[.\-)]?\s*(lik|lık|lük|luk)/i.test(s)) return true;
  return /мест|place|orun|yer/i.test(s);
}

/** stage_name içindeki açık yerleştirme sırasını (3/5/7) okur, varsa. */
function placementRankFromName(
  stageName?: string | null,
): 3 | 5 | 7 | undefined {
  if (!stageName) return undefined;
  const m = stageName.match(/([357])/);
  if (!m) return undefined;
  return Number(m[1]) as 3 | 5 | 7;
}

function stageRank(m: Match): number {
  if (m.stage_type === "group") return 0;
  // Yerleştirme maçları (3./5./7.lik) tüm normal turlardan sonra ama finalden
  // hemen önce; sıra 7 → 5 → 3 (3.lük finale en yakın).
  if (isPlacementName(m.stage_name)) {
    const rank = placementRankFromName(m.stage_name) ?? 5;
    const offset = rank === 7 ? 1 : rank === 5 ? 2 : 3;
    return 900 + offset;
  }
  if (m.stage_type === "final") return 1000;
  // Erken playoff turları (çeyrek, yarı, …) bracket sırasında.
  return 100 + (m.round_index ?? 0);
}

export function compareMatches(a: Match, b: Match): number {
  const da = a.datetime ? Date.parse(a.datetime) : null;
  const db = b.datetime ? Date.parse(b.datetime) : null;
  if (da !== db) {
    if (da == null) return 1;
    if (db == null) return -1;
    return da - db;
  }
  return stageRank(a) - stageRank(b);
}
