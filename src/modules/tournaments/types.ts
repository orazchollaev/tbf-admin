/**
 * Tournaments (турниры) modülüne özgü tipler.
 *
 * Tasarım notu: Bu modülün backend sözleşmesi henüz tanımlı değil. Diğer
 * modüller dil alanlarını `name_tm/name_ru/name_en` üçlüsüyle taşır; burada
 * sözleşmeyi biz tanımladığımız için çok dilli alanları doğrudan iç içe
 * `Localized` ({ tk, ru, en }) nesnesi olarak saklarız — LangField bununla
 * birebir çalışır ve gereksiz mapping ortadan kalkar. Tarihler API'de ISO
 * string, formda `Date` nesnesidir (mappers.ts çevirir).
 */

import type { Localized } from "@/shared/types/lang";

export type { Lang, Localized } from "@/shared/types/lang";
export { LANGS } from "@/shared/types/lang";
export { emptyLocalized } from "@/shared/utils/localized";

/* ============================================================= ENUMS / UNIONS */

/** Oyun tipi (turnuva genelinde). */
export type GameType = "5x5" | "3x3" | "mini5x5";

/** Turnuva durumu. */
export type TournamentStatus = "draft" | "active" | "completed" | "cancelled";

/** Cinsiyet (kategori seviyesinde). */
export type Gender = "male" | "female" | "mixed";

/** Turnuva/kategori formatı — sabit kural değil, genişletilebilir liste. */
export type FormatType =
  | "league"
  | "round_robin"
  | "single_elim"
  | "double_elim"
  | "group_stage"
  | "group_playoff"
  | "swiss"
  | "custom";

/** Maç durumu (canlı skor yok — FIBA Event Maker mantığı). */
export type MatchStatus = "scheduled" | "finished" | "forfeit" | "bye";

/** Hükmen / sahadan çekilme skoru (FIBA: 20-0). */
export const FORFEIT_SCORE = 20;

/**
 * Maç aşaması — filtreleme/sıralama/otomasyon için enum (eski "stage: string"
 * yerine). `stage_name` opsiyoneldir (örn. grup adı "A").
 */
export type StageType =
  | "group"
  | "playoff"
  | "round_of_16"
  | "quarter_final"
  | "semi_final"
  | "final";

/** Hükmen sonuç türü. */
export type ForfeitType = "technical" | "walkover";

/** Saha durumu. */
export type CourtStatus = "active" | "inactive";

/** Yaş kategorisi türü (dinamik). */
export type AgeCategoryKind = "under" | "birth_range" | "open" | "custom";

/** Kadro üyesi rolü (takımda — yönetici yok). */
export type RosterRole = "player" | "coach";

/* ============================================================= STORED ENTITIES */

/**
 * Yaş kategorisi — global, federasyon tarafından genişletilebilir dinamik liste.
 * Örn. U18, U16, "2010-2012 doğumlular", "Serbest yaş".
 */
export interface AgeCategory {
  id: number;
  label: Localized;
  kind: AgeCategoryKind;
  birth_year_from?: number | null;
  birth_year_to?: number | null;
  description?: Localized;
}

/** Saha / salon (bir turnuvada birden fazla olabilir, özellikle 3x3). */
export interface Court {
  id: number;
  tournament_id: number;
  name: Localized;
  city: Localized;
  gym: Localized;
  description: Localized;
  status: CourtStatus;
}

/** Kadro üyesi — kulüpten içe aktarılmış (person_id) veya manuel (person_id: null). */
export interface RosterMember {
  id: number;
  person_id: number | null;
  name: string;
  number?: string;
  role: RosterRole;
  /** Oyuncu/antrenör fotoğrafı (backend yakında ekleyecek; persons'tan taşınır). */
  image_path?: string | null;
  /** Milli takım üyesi mi (persons'tan taşınır). */
  is_national?: boolean;
}

/** Takım — kulüpten tamamen bağımsız; logo, kulüp bağlantısı ve menajer yok. */
export interface Team {
  id: number;
  tournament_id: number;
  category_id: number | null;
  /** Grup harfi (A, B, ...) — grup formatlarında "Группы" sekmesinde atanır. */
  group?: string | null;
  name: Localized;
  players: RosterMember[];
  coaches: RosterMember[];
}

/** Formata özgü yapılandırma (her kategori kendi formatını kullanır). */
export interface FormatConfig {
  /** Grup sayısı (group_stage / group_playoff). */
  groups?: number;
  /** Devre sayısı: 1 tek, 2 çift (round robin / league / grup içi). */
  legs?: 1 | 2;
  /** 3.lük maçı (single_elim / group_playoff). */
  third_place?: boolean;
  /** Seribaşı sıralı eşleştirme (single_elim). */
  seeded?: boolean;
  /** Grup başına üst tura çıkan (group_playoff). */
  qualifiers_per_group?: number;
  /** Eleyenler için 5.lik maçı — group_playoff (2 grup) veya poolsuz single_elim (6 takım). */
  placement_fifth?: boolean;
  /** Eleyenler için 7.lik maçı — group_playoff, 2 grup. */
  placement_seventh?: boolean;
  /** group_stage + third_place: hangi sıralar yerleştirme maçı oynar. [2] = 3.lük. */
  placement_ranks?: number[];
  /** Pley-off her tur maçında kaç oyun: 1 = tek maç, 2 = iki ayak, 3 = best-of-3. */
  ko_legs?: 1 | 2 | 3;
  /** KO board tohum sırası (etiket dizisi). Kullanıcı drag-drop ile değiştirir. */
  seed_order?: string[];
}

/** Format + formata özgü yapılandırma çifti (FormatSelect'in modeli). */
export interface FormatChoice {
  format: FormatType;
  formatConfig: FormatConfig;
}

/** Turnuva içi kategori (FIBA "category" — örn. "U18 Boys"). Ad çok dilli. */
export interface Category {
  id: number;
  tournament_id: number;
  name: Localized;
  gender: Gender;
  age_category_id: number | null;
  format: FormatType;
  format_config: FormatConfig;
  order: number;
}

/** Hükmen sonuç gövdesi. */
export interface Forfeit {
  winner_team_id: number;
  type: ForfeitType;
}

/** Maç (fikstür + sonuç tek kayıtta). */
export interface Match {
  id: number;
  tournament_id: number;
  category_id: number;
  stage_type: StageType;
  stage_name?: string;
  /** Eleme turunda tur sırası (0 = ilk tur). */
  round_index?: number | null;
  /** Tur içindeki bracket sırası. */
  slot?: number | null;
  /** Çok ayaklı eşleşmede bu maçın ayak numarası (1 = ilk ayak). Tek maçta boş. */
  leg?: number | null;
  /** Eşleşmenin toplam ayak sayısı (ko_legs). Tek maçta boş. */
  legs?: number | null;
  home_team_id: number | null;
  away_team_id: number | null;
  court_id: number | null;
  datetime: string | null;
  referee_ids: number[];
  status: MatchStatus;
  home_score: number | null;
  away_score: number | null;
  forfeit?: Forfeit | null;
  /** Periyot skorları — şimdilik detaylı değil, alan ileriye dönük. */
  period_scores?: { home: number; away: number }[] | null;
  /** Bracket ilerletme: kazananın gideceği maç ve taraf. */
  next_match_id?: number | null;
  next_slot?: "home" | "away" | null;
  /** Mağlubun gideceği maç ve taraf (3.lük maçı için). */
  loser_next_match_id?: number | null;
  loser_next_slot?: "home" | "away" | null;
}

/** Turnuva (üst seviye). */
export interface Tournament {
  id: number;
  name: Localized;
  description: Localized;
  image_path: string | null;
  season: string;
  start_date: string;
  end_date: string | null;
  city: Localized;
  gym: Localized;
  game_type: GameType;
  status: TournamentStatus;
  created_at?: string;
  updated_at?: string;
}

/** Türetilmiş puan tablosu satırı (saklanmaz, utils/standings üretir). */
export interface Standing {
  team_id: number;
  played: number;
  won: number;
  lost: number;
  scored: number;
  conceded: number;
  diff: number;
  points: number;
}

/* ============================================================= FORM MODELS */

/** Turnuva oluştur/düzenle form modeli (camelCase, Date nesneleri). */
export interface TournamentFormModel {
  name: Localized;
  description: Localized;
  imagePath: string | null;
  season: string;
  startDate: Date | null;
  endDate: Date | null;
  city: Localized;
  gym: Localized;
  gameType: GameType;
  status: TournamentStatus;
}

/** Kategori form modeli. Ad çok dilli. */
export interface CategoryFormModel {
  name: Localized;
  gender: Gender;
  ageCategoryId: number | null;
}

/** Saha form modeli. */
export interface CourtFormModel {
  name: Localized;
  city: Localized;
  gym: Localized;
  description: Localized;
  status: CourtStatus;
}

/** Takım form modeli (kulüp bağlantısı yok). */
export interface TeamFormModel {
  name: Localized;
  categoryId: number | null;
  players: RosterMember[];
  coaches: RosterMember[];
}

/** Maç form modeli. */
export interface MatchFormModel {
  categoryId: number | null;
  stageType: StageType;
  stageName: string;
  homeTeamId: number | null;
  awayTeamId: number | null;
  courtId: number | null;
  datetime: Date | null;
  refereeIds: number[];
}

/* ============================================================= OPTION LISTS (RU) */

export const GAME_TYPE_OPTIONS: { value: GameType; label: string }[] = [
  { value: "5x5", label: "5x5" },
  { value: "3x3", label: "3x3" },
  { value: "mini5x5", label: "Мини 5x5" },
];

export const STATUS_OPTIONS: {
  value: TournamentStatus;
  label: string;
  severity: string;
}[] = [
  { value: "draft", label: "Черновик", severity: "secondary" },
  { value: "active", label: "Активен", severity: "success" },
  { value: "completed", label: "Завершён", severity: "info" },
  { value: "cancelled", label: "Отменён", severity: "danger" },
];

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "male", label: "Мужчины" },
  { value: "female", label: "Женщины" },
  { value: "mixed", label: "Смешанный" },
];

/** Format seçenekleri. `auto` = otomatik fikstür/standings desteklenir. */
export const FORMAT_OPTIONS: {
  value: FormatType;
  label: string;
  auto: boolean;
  bracket: boolean;
}[] = [
  { value: "league", label: "Лига", auto: true, bracket: false },
  { value: "round_robin", label: "Круговой", auto: true, bracket: false },
  {
    value: "single_elim",
    label: "Олимпийская система",
    auto: true,
    bracket: true,
  },
  {
    value: "double_elim",
    label: "Двойное выбывание",
    auto: false,
    bracket: true,
  },
  { value: "group_stage", label: "Групповой этап", auto: true, bracket: false },
  {
    value: "group_playoff",
    label: "Группы + плей-офф",
    auto: true,
    bracket: true,
  },
  { value: "swiss", label: "Швейцарская система", auto: false, bracket: false },
  { value: "custom", label: "Произвольный", auto: false, bracket: false },
];

export const STAGE_TYPE_OPTIONS: { value: StageType; label: string }[] = [
  { value: "group", label: "Группа" },
  { value: "playoff", label: "Плей-офф" },
  { value: "round_of_16", label: "1/8 финала" },
  { value: "quarter_final", label: "1/4 финала" },
  { value: "semi_final", label: "1/2 финала" },
  { value: "final", label: "Финал" },
];

export const COURT_STATUS_OPTIONS: {
  value: CourtStatus;
  label: string;
  severity: string;
}[] = [
  { value: "active", label: "Активна", severity: "success" },
  { value: "inactive", label: "Неактивна", severity: "secondary" },
];

export const MATCH_STATUS_OPTIONS: {
  value: MatchStatus;
  label: string;
  severity: string;
}[] = [
  { value: "scheduled", label: "Запланирован", severity: "secondary" },
  { value: "finished", label: "Завершён", severity: "success" },
  { value: "forfeit", label: "Тех. поражение", severity: "danger" },
  { value: "bye", label: "Бай", severity: "info" },
];

export const AGE_KIND_OPTIONS: { value: AgeCategoryKind; label: string }[] = [
  { value: "under", label: "До возраста (U..)" },
  { value: "birth_range", label: "Год рождения" },
  { value: "open", label: "Свободный возраст" },
  { value: "custom", label: "Произвольный" },
];

export const FORFEIT_TYPE_OPTIONS: { value: ForfeitType; label: string }[] = [
  { value: "technical", label: "Техническое поражение" },
  { value: "walkover", label: "Неявка" },
];

export const ROSTER_ROLE_OPTIONS: { value: RosterRole; label: string }[] = [
  { value: "player", label: "Игрок" },
  { value: "coach", label: "Тренер" },
];
