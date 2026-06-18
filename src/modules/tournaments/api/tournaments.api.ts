/**
 * Tournaments veri erişim katmanı (gateway). ŞU AN: localStorage mock (mock/db).
 * Sadece veri okur/yazar — iş mantığı (fikstür/standings/bracket) yoktur; o
 * store + utils'tedir. Yanıt şekilleri gelecekteki gerçek API ile aynıdır.
 *
 * GERÇEK API'YE GEÇİŞ:
 *   import { createCrudApi } from "@/shared/api";
 *   export const tournamentsApi = {
 *     ...createCrudApi<Tournament, TournamentPayload>(ENDPOINTS.tournaments),
 *     getById: (id) => http.get(`${ENDPOINTS.tournaments.getAll}/${id}`),
 *     categories: { ... }, courts: { ... }, ...
 *   };
 * Store/bileşenler değişmeden çalışmaya devam eder.
 */

import type { GetListParams, ListResponse } from "@/shared/types/api";
import type {
  AgeCategory,
  Category,
  Court,
  Match,
  Team,
  Tournament,
} from "../types";
import type { DraftMatch } from "../utils/fixtures";
import { materializeDraftMatches } from "../utils/fixtures";
import { load, save, nextId } from "../mock/db";
import { delay } from "../mock/delay";
import { pickLocalized } from "@/shared/utils/localized";

/** useListResource'un beklediği AxiosResponse-benzeri sarmalayıcı. */
type ListLike<T> = { data: ListResponse<T> };
const listLike = <T>(data: T[], total: number): ListLike<T> => ({
  data: { data, total_count: total },
});

function nameMatches(t: Tournament, q: string): boolean {
  const hay = pickLocalized(t.name.ru, t.name.tk, t.name.en).toLowerCase();
  return hay.includes(q.toLowerCase());
}

/* ============================================================= TOURNAMENTS */

export interface TournamentListParams extends GetListParams {
  status?: string;
  season?: string;
  game_type?: string;
}

async function getAll(
  params: TournamentListParams = {},
): Promise<ListLike<Tournament>> {
  await delay();
  const db = load();
  let rows = [...db.tournaments];

  if (params.search) rows = rows.filter((t) => nameMatches(t, params.search!));
  if (params.status) rows = rows.filter((t) => t.status === params.status);
  if (params.season) rows = rows.filter((t) => t.season === params.season);
  if (params.game_type)
    rows = rows.filter((t) => t.game_type === params.game_type);

  rows.sort((a, b) => b.id - a.id);

  const total = rows.length;
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const start = (page - 1) * limit;
  return listLike(rows.slice(start, start + limit), total);
}

async function getById(id: number): Promise<Tournament | null> {
  await delay();
  return load().tournaments.find((t) => t.id === id) ?? null;
}

async function add(body: Omit<Tournament, "id">): Promise<Tournament> {
  await delay();
  const db = load();
  const row: Tournament = {
    ...body,
    id: nextId(),
    created_at: new Date().toISOString(),
  };
  db.tournaments.push(row);
  save();
  return row;
}

async function update(body: Tournament): Promise<Tournament> {
  await delay();
  const db = load();
  const i = db.tournaments.findIndex((t) => t.id === body.id);
  if (i !== -1) {
    db.tournaments[i] = { ...body, updated_at: new Date().toISOString() };
    save();
    return db.tournaments[i];
  }
  return body;
}

async function remove(id: number): Promise<void> {
  await delay();
  const db = load();
  db.tournaments = db.tournaments.filter((t) => t.id !== id);
  db.categories = db.categories.filter((c) => c.tournament_id !== id);
  db.courts = db.courts.filter((c) => c.tournament_id !== id);
  db.teams = db.teams.filter((t) => t.tournament_id !== id);
  db.matches = db.matches.filter((m) => m.tournament_id !== id);
  save();
}

/* ============================================================= GENERIC HELPERS */

/** Bir koleksiyona id ile ekleme/güncelleme/silme üreten küçük yardımcı. */
function collection<T extends { id: number; tournament_id: number }>(
  pick: (db: ReturnType<typeof load>) => T[],
  setBack: (db: ReturnType<typeof load>, rows: T[]) => void,
) {
  return {
    async list(tournamentId: number): Promise<T[]> {
      await delay();
      return pick(load()).filter((r) => r.tournament_id === tournamentId);
    },
    async add(
      tournamentId: number,
      body: Omit<T, "id" | "tournament_id">,
    ): Promise<T> {
      await delay();
      const db = load();
      const row = { ...body, id: nextId(), tournament_id: tournamentId } as T;
      setBack(db, [...pick(db), row]);
      save();
      return row;
    },
    async update(body: T): Promise<T> {
      await delay();
      const db = load();
      setBack(
        db,
        pick(db).map((r) => (r.id === body.id ? body : r)),
      );
      save();
      return body;
    },
    async remove(id: number): Promise<void> {
      await delay();
      const db = load();
      setBack(
        db,
        pick(db).filter((r) => r.id !== id),
      );
      save();
    },
  };
}

/* ============================================================= AGE CATEGORIES (global) */

const ageCategories = {
  async list(): Promise<AgeCategory[]> {
    await delay();
    return [...load().ageCategories];
  },
  async add(body: Omit<AgeCategory, "id">): Promise<AgeCategory> {
    await delay();
    const db = load();
    const row: AgeCategory = { ...body, id: nextId() };
    db.ageCategories.push(row);
    save();
    return row;
  },
};

/* ============================================================= NESTED RESOURCES */

const categories = collection<Category>(
  (db) => db.categories,
  (db, rows) => {
    db.categories = rows;
  },
);

const courts = collection<Court>(
  (db) => db.courts,
  (db, rows) => {
    db.courts = rows;
  },
);

const teamsBase = collection<Team>(
  (db) => db.teams,
  (db, rows) => {
    db.teams = rows;
  },
);
const teams = {
  ...teamsBase,
  /** Takım silinince maçlardaki referansları boşa çeker. */
  async remove(id: number): Promise<void> {
    await delay();
    const db = load();
    db.teams = db.teams.filter((t) => t.id !== id);
    db.matches = db.matches.map((m) => ({
      ...m,
      home_team_id: m.home_team_id === id ? null : m.home_team_id,
      away_team_id: m.away_team_id === id ? null : m.away_team_id,
    }));
    save();
  },
};

const matchesBase = collection<Match>(
  (db) => db.matches,
  (db, rows) => {
    db.matches = rows;
  },
);
const matches = {
  ...matchesBase,
  /** Bir turnuvanın tüm maçları (kategoriye göre store filtreler). */
  async list(tournamentId: number): Promise<Match[]> {
    await delay();
    return load().matches.filter((m) => m.tournament_id === tournamentId);
  },
  /**
   * Bir kategorinin maçlarını üretilen taslaklarla değiştirir. Id'leri burada
   * (veri katmanı) atar — gerçek backend de id'yi kendi atar.
   */
  async generateForCategory(
    tournamentId: number,
    categoryId: number,
    drafts: DraftMatch[],
  ): Promise<Match[]> {
    await delay();
    const db = load();
    const created = materializeDraftMatches(drafts, {
      tournament_id: tournamentId,
      category_id: categoryId,
      nextId,
    });
    db.matches = [
      ...db.matches.filter((m) => m.category_id !== categoryId),
      ...created,
    ];
    save();
    return created;
  },
  /** Birden çok maçı toplu kaydeder (örn. bracket ilerletme sonrası). */
  async saveMany(rows: Match[]): Promise<Match[]> {
    await delay();
    const db = load();
    const byId = new Map(rows.map((m) => [m.id, m]));
    db.matches = db.matches.map((m) => byId.get(m.id) ?? m);
    save();
    return rows;
  },
  /** Bir kategorinin tüm maçlarını siler. */
  async clearCategory(categoryId: number): Promise<void> {
    await delay();
    const db = load();
    db.matches = db.matches.filter((m) => m.category_id !== categoryId);
    save();
  },
  /** Sadece playoff/yerleştirme maçlarını siler (grup maçları kalır). */
  async clearPlayoff(categoryId: number): Promise<void> {
    await delay();
    const db = load();
    db.matches = db.matches.filter(
      (m) => !(m.category_id === categoryId && m.stage_type !== "group"),
    );
    save();
  },
  /** Üretilen taslakları mevcut maçlara ekler (silmeden) — playoff tohumlama. */
  async appendGenerated(
    tournamentId: number,
    categoryId: number,
    drafts: DraftMatch[],
  ): Promise<Match[]> {
    await delay();
    const db = load();
    const created = materializeDraftMatches(drafts, {
      tournament_id: tournamentId,
      category_id: categoryId,
      nextId,
    });
    db.matches = [...db.matches, ...created];
    save();
    return created;
  },
};

/* ============================================================= EXPORT */

export const tournamentsApi = {
  // useListResource arayüzü (getAll + remove) — liste store'u doğrudan kullanır.
  getAll,
  remove,
  // detay
  getById,
  add,
  update,
  ageCategories,
  categories,
  courts,
  teams,
  matches,
};
