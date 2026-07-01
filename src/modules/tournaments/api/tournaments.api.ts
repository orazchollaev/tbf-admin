/**
 * Tournaments veri erişim katmanı (gateway) — GERÇEK backend (/admin/tournaments).
 * Sadece veri okur/yazar; iş mantığı (fikstür/standings/bracket) store+utils'te.
 *
 * Tüketim şekli (store'lara göre):
 *  - getAll/remove → useListResource ham AxiosResponse bekler (res.data.data).
 *  - diğer tümü → düz nesne döner (.then(r => r.data)).
 */

import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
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

const E = ENDPOINTS.tournaments;

/* ============================================================= TOURNAMENTS */

export interface TournamentListParams extends GetListParams {
  status?: string;
  season?: string;
  game_type?: string;
}

function getAll(params: TournamentListParams = {}) {
  return http.get<ListResponse<Tournament>>(E.getAll, { params });
}

function remove(id: number) {
  return http.delete(E.remove(id));
}

function getById(id: number): Promise<Tournament> {
  return http.get<Tournament>(E.byId(id)).then((r) => r.data);
}

function add(body: Omit<Tournament, "id">): Promise<Tournament> {
  return http.post<Tournament>(E.add, body).then((r) => r.data);
}

function update(body: Tournament): Promise<Tournament> {
  return http.put<Tournament>(E.update(body.id), body).then((r) => r.data);
}

/* ============================================================= AGE CATEGORIES (global) */

const ageCategories = {
  list(): Promise<AgeCategory[]> {
    return http.get<AgeCategory[]>(E.ageCategories).then((r) => r.data);
  },
  add(body: Omit<AgeCategory, "id">): Promise<AgeCategory> {
    return http.post<AgeCategory>(E.ageCategories, body).then((r) => r.data);
  },
};

/* ============================================================= NESTED RESOURCES */

const categories = {
  list(tournamentId: number): Promise<Category[]> {
    return http.get<Category[]>(E.categories(tournamentId)).then((r) => r.data);
  },
  add(
    tournamentId: number,
    body: Omit<Category, "id" | "tournament_id">,
  ): Promise<Category> {
    return http
      .post<Category>(E.categories(tournamentId), body)
      .then((r) => r.data);
  },
  update(body: Category): Promise<Category> {
    return http
      .put<Category>(E.categoryItem(body.id), body)
      .then((r) => r.data);
  },
  remove(id: number): Promise<void> {
    return http.delete(E.categoryItem(id)).then(() => undefined);
  },
};

const courts = {
  list(tournamentId: number): Promise<Court[]> {
    return http.get<Court[]>(E.courts(tournamentId)).then((r) => r.data);
  },
  add(
    tournamentId: number,
    body: Omit<Court, "id" | "tournament_id">,
  ): Promise<Court> {
    return http.post<Court>(E.courts(tournamentId), body).then((r) => r.data);
  },
  update(body: Court): Promise<Court> {
    return http.put<Court>(E.courtItem(body.id), body).then((r) => r.data);
  },
  remove(id: number): Promise<void> {
    return http.delete(E.courtItem(id)).then(() => undefined);
  },
};

const teams = {
  list(tournamentId: number): Promise<Team[]> {
    return http.get<Team[]>(E.teams(tournamentId)).then((r) => r.data);
  },
  getById(id: number): Promise<Team> {
    return http.get<Team>(E.teamItem(id)).then((r) => r.data);
  },
  add(
    tournamentId: number,
    body: Omit<Team, "id" | "tournament_id">,
  ): Promise<Team> {
    return http.post<Team>(E.teams(tournamentId), body).then((r) => r.data);
  },
  update(body: Team): Promise<Team> {
    return http.put<Team>(E.teamItem(body.id), body).then((r) => r.data);
  },
  /** Takım silinince backend maçlardaki referansları boşa çeker. */
  remove(id: number): Promise<void> {
    return http.delete(E.teamItem(id)).then(() => undefined);
  },
};

const matches = {
  /** Bir turnuvanın tüm maçları (kategoriye göre store filtreler). */
  list(tournamentId: number): Promise<Match[]> {
    return http.get<Match[]>(E.matches(tournamentId)).then((r) => r.data);
  },
  add(
    tournamentId: number,
    body: Omit<Match, "id" | "tournament_id">,
  ): Promise<Match> {
    return http.post<Match>(E.matches(tournamentId), body).then((r) => r.data);
  },
  update(body: Match): Promise<Match> {
    return http.put<Match>(E.matchItem(body.id), body).then((r) => r.data);
  },
  remove(id: number): Promise<void> {
    return http.delete(E.matchItem(id)).then(() => undefined);
  },
  /** Bir kategorinin maçlarını üretilen taslaklarla değiştirir (backend id atar). */
  generateForCategory(
    tournamentId: number,
    categoryId: number,
    drafts: DraftMatch[],
  ): Promise<Match[]> {
    return http
      .post<Match[]>(E.matchesGenerate(tournamentId), {
        category_id: categoryId,
        drafts,
      })
      .then((r) => r.data);
  },
  /** Birden çok maçı toplu kaydeder (örn. bracket ilerletme sonrası). */
  saveMany(rows: Match[]): Promise<Match[]> {
    return http.post<Match[]>(E.matchesSaveMany, rows).then((r) => r.data);
  },
  /** Bir kategorinin tüm maçlarını siler. */
  clearCategory(categoryId: number): Promise<void> {
    return http
      .delete(E.matchesClearCategory(categoryId))
      .then(() => undefined);
  },
  /** Sadece playoff/yerleştirme maçlarını siler (grup maçları kalır). */
  clearPlayoff(categoryId: number): Promise<void> {
    return http.delete(E.matchesClearPlayoff(categoryId)).then(() => undefined);
  },
  /** Üretilen taslakları mevcut maçlara ekler (silmeden) — playoff tohumlama. */
  appendGenerated(
    tournamentId: number,
    categoryId: number,
    drafts: DraftMatch[],
  ): Promise<Match[]> {
    return http
      .post<Match[]>(E.matchesAppend(tournamentId), {
        category_id: categoryId,
        drafts,
      })
      .then((r) => r.data);
  },
};

/* ============================================================= EXPORT */

export const tournamentsApi = {
  getAll,
  remove,
  getById,
  add,
  update,
  ageCategories,
  categories,
  courts,
  teams,
  matches,
};
