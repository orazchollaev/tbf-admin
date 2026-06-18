/**
 * Form modeli <-> domain (stored) çevirimleri ve gösterim yardımcıları.
 * Sadece veri dönüşümü yapar (yan etki yok). İş mantığı store/utils'tedir.
 */

import { emptyLocalized } from "@/shared/utils/localized";
import { pickLocalized } from "@/shared/utils/localized";
import { toApiDate } from "@/shared/utils/date";
import type { Localized } from "@/shared/types/lang";
import type {
  Tournament,
  TournamentFormModel,
  Category,
  CategoryFormModel,
  Court,
  CourtFormModel,
  Team,
  TeamFormModel,
  Match,
  MatchFormModel,
} from "./types";

export { pickLocalized } from "@/shared/utils/localized";

/** Çok dilli alandan gösterilecek metni seçer (ru → tk → en → "—"). */
export function pickName(l?: Localized | null): string {
  if (!l) return "—";
  return pickLocalized(l.ru, l.tk, l.en);
}

/* ----------------------------------------------------------------- Tournament */

export function emptyTournamentForm(): TournamentFormModel {
  return {
    name: emptyLocalized(),
    description: emptyLocalized(),
    imagePath: null,
    season: String(new Date().getFullYear()),
    startDate: null,
    endDate: null,
    city: emptyLocalized(),
    gym: emptyLocalized(),
    gameType: "5x5",
    status: "draft",
  };
}

export function toTournamentForm(t: Tournament): TournamentFormModel {
  return {
    name: { ...t.name },
    description: { ...t.description },
    imagePath: t.image_path,
    season: t.season,
    startDate: t.start_date ? new Date(t.start_date) : null,
    endDate: t.end_date ? new Date(t.end_date) : null,
    city: { ...t.city },
    gym: { ...t.gym },
    gameType: t.game_type,
    status: t.status,
  };
}

/** Form -> kaydedilecek gövde (id'siz; store id/ts ekler). */
export function fromTournamentForm(
  m: TournamentFormModel,
): Omit<Tournament, "id"> {
  return {
    name: m.name,
    description: m.description,
    image_path: m.imagePath,
    season: m.season,
    start_date: m.startDate ? toApiDate(m.startDate) : "",
    end_date: m.endDate ? toApiDate(m.endDate) : null,
    city: m.city,
    gym: m.gym,
    game_type: m.gameType,
    status: m.status,
  };
}

/* ----------------------------------------------------------------- Category */

export function emptyCategoryForm(): CategoryFormModel {
  return {
    name: emptyLocalized(),
    gender: "male",
    ageCategoryId: null,
  };
}

export function toCategoryForm(c: Category): CategoryFormModel {
  return {
    name: { ...c.name },
    gender: c.gender,
    ageCategoryId: c.age_category_id,
  };
}

export function fromCategoryForm(
  m: CategoryFormModel,
): Omit<Category, "id" | "tournament_id" | "order"> {
  return {
    name: m.name,
    gender: m.gender,
    age_category_id: m.ageCategoryId,
    format: "custom",
    format_config: {},
  };
}

/* ----------------------------------------------------------------- Court */

export function emptyCourtForm(): CourtFormModel {
  return {
    name: emptyLocalized(),
    city: emptyLocalized(),
    gym: emptyLocalized(),
    description: emptyLocalized(),
    status: "active",
  };
}

export function toCourtForm(c: Court): CourtFormModel {
  return {
    name: { ...c.name },
    city: { ...c.city },
    gym: { ...c.gym },
    description: { ...c.description },
    status: c.status,
  };
}

export function fromCourtForm(
  m: CourtFormModel,
): Omit<Court, "id" | "tournament_id"> {
  return {
    name: m.name,
    city: m.city,
    gym: m.gym,
    description: m.description,
    status: m.status,
  };
}

/* ----------------------------------------------------------------- Team */

export function emptyTeamForm(): TeamFormModel {
  return {
    name: emptyLocalized(),
    categoryId: null,
    players: [],
    coaches: [],
  };
}

export function toTeamForm(t: Team): TeamFormModel {
  return {
    name: { ...t.name },
    categoryId: t.category_id,
    players: t.players.map((p) => ({ ...p })),
    coaches: t.coaches.map((c) => ({ ...c })),
  };
}

export function fromTeamForm(
  m: TeamFormModel,
): Omit<Team, "id" | "tournament_id"> {
  return {
    name: m.name,
    category_id: m.categoryId,
    players: m.players,
    coaches: m.coaches,
  };
}

/* ----------------------------------------------------------------- Match */

export function emptyMatchForm(
  categoryId: number | null = null,
): MatchFormModel {
  return {
    categoryId,
    stageType: "group",
    stageName: "",
    homeTeamId: null,
    awayTeamId: null,
    courtId: null,
    datetime: null,
    refereeIds: [],
  };
}

export function toMatchForm(m: Match): MatchFormModel {
  return {
    categoryId: m.category_id,
    stageType: m.stage_type,
    stageName: m.stage_name ?? "",
    homeTeamId: m.home_team_id,
    awayTeamId: m.away_team_id,
    courtId: m.court_id,
    datetime: m.datetime ? new Date(m.datetime) : null,
    refereeIds: [...m.referee_ids],
  };
}

export function fromMatchForm(
  m: MatchFormModel,
): Pick<
  Match,
  | "category_id"
  | "stage_type"
  | "stage_name"
  | "home_team_id"
  | "away_team_id"
  | "court_id"
  | "datetime"
  | "referee_ids"
> {
  return {
    category_id: m.categoryId as number,
    stage_type: m.stageType,
    stage_name: m.stageName.trim() || undefined,
    home_team_id: m.homeTeamId,
    away_team_id: m.awayTeamId,
    court_id: m.courtId,
    datetime: m.datetime ? m.datetime.toISOString() : null,
    referee_ids: m.refereeIds,
  };
}
