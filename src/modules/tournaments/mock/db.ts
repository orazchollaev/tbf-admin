/**
 * localStorage destekli mock veritabanı. Tüm entity'ler tek kök nesnede tutulur;
 * `seq` global id sayacıdır. İlk erişimde boşsa demo tohumu yüklenir (seed.ts).
 *
 * Gerçek API'ye geçiş: api/tournaments.api.ts içindeki gövdeler http çağrısıyla
 * değiştirilir; bu dosya ve seed tamamen kaldırılabilir.
 */

import type {
  AgeCategory,
  Category,
  Court,
  Match,
  Team,
  Tournament,
} from "../types";
import { buildSeed } from "./seed";

const STORAGE_KEY = "tbf:tournaments:v2";

export interface DbRoot {
  seq: number;
  tournaments: Tournament[];
  ageCategories: AgeCategory[];
  categories: Category[];
  courts: Court[];
  teams: Team[];
  matches: Match[];
}

let cache: DbRoot | null = null;

function read(): DbRoot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DbRoot) : null;
  } catch {
    return null;
  }
}

function write(root: DbRoot): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
}

/** Veritabanını döndürür (gerekirse tohumlar). */
export function load(): DbRoot {
  if (cache) return cache;
  cache = read() ?? buildSeed();
  write(cache);
  return cache;
}

/** Bellekteki değişiklikleri kalıcı yazar. */
export function save(): void {
  if (cache) write(cache);
}

/** Yeni global id ayırır (kalıcılık için save çağıran taraf sorumlu). */
export function nextId(): number {
  const db = load();
  db.seq += 1;
  return db.seq;
}

/** Demo tohumunu sıfırlar (geliştirme yardımcı). */
export function reset(): DbRoot {
  cache = buildSeed();
  write(cache);
  return cache;
}
