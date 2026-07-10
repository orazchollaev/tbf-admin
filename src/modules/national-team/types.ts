/** Milli takım (Türkmenistan) modülüne özgü tipler. */

/* ============================================================= ENUMS / UNIONS */

/** Oyun formatı — turnuva GameType ile aynı değerler. */
export type NtFormat = "5x5" | "3x3";

/** Yaş kategorisi — artık DB'den dinamik geliyor (bkz. NTCategory), kod (code) serbest string. */
export type NtType = string;

/** Cinsiyet. */
export type NtGender = "male" | "female";

/** Kadro (sadece oyuncularda). */
export type NtComposition = "main" | "reserve";

/* ============================================================= ENTITIES (API) */

/** Sunucudan dönen milli takım oyuncusu (personals JOIN ile dolu isim alanları). */
export interface NationalPlayer {
  id: number;
  player_id: number;
  format: string;
  type: string;
  gender: string;
  composition: string;
  name_en: string;
  name_tm: string;
  name_ru: string;
  surname_en: string;
  surname_tm: string;
  surname_ru: string;
  patronymic_en: string;
  patronymic_tm: string;
  patronymic_ru: string;
  birthday: string;
  image_path: string;
  fiba_link: string;
  club_name_en: string;
  club_name_tm: string;
  club_name_ru: string;
  club_logo: string;
}

/** Sunucudan dönen milli takım antrenörü (composition yok). */
export interface NationalCoach {
  id: number;
  coach_id: number;
  format: string;
  type: string;
  gender: string;
  name_en: string;
  name_tm: string;
  name_ru: string;
  surname_en: string;
  surname_tm: string;
  surname_ru: string;
  patronymic_en: string;
  patronymic_tm: string;
  patronymic_ru: string;
  birthday: string;
  image_path: string;
  fiba_link: string;
  club_name_en: string;
  club_name_tm: string;
  club_name_ru: string;
  club_logo: string;
}

/** Dropdown'dan dönen seçilebilir kişi (henüz eklenmemiş). */
export interface PersonalDDL {
  id: number;
  name: string;
  surname: string;
  patronymic: string;
  image_path: string;
  club_name: string;
  club_logo: string;
}

/** Dinamik milli takım kategorisi (yaş grubu ya da custom, ör. "Universite Milli Ýygyndysy"). */
export interface NTCategory {
  id: number;
  code: string;
  label_tk: string;
  label_ru: string;
  label_en: string;
  kind: "age" | "custom";
  sort_order: number;
  is_active: boolean;
}

export interface AddCategoryPayload {
  code: string;
  label_tk: string;
  label_ru: string;
  label_en: string;
  kind: "age" | "custom";
  sort_order: number;
}
export interface UpdateCategoryPayload extends AddCategoryPayload {
  id: number;
  is_active: boolean;
}

/* ============================================================= PAYLOADS */

export interface AddPlayerPayload {
  player_id: number;
  format: string;
  type: string;
  gender: string;
  composition: string;
}
export interface UpdatePlayerPayload extends AddPlayerPayload {
  id: number;
}

export interface AddCoachPayload {
  coach_id: number;
  format: string;
  type: string;
  gender: string;
}
export interface UpdateCoachPayload extends AddCoachPayload {
  id: number;
}

/* ============================================================= PARAMS */

/** Listeleri belirleyen aktif filtre (format + type + gender). */
export interface NationalFilters {
  format: NtFormat;
  type: NtType;
  gender: NtGender;
}

/** Dropdown sorgu parametreleri. */
export interface DropdownParams extends NationalFilters {
  lang: string;
  search?: string;
  limit?: number;
  page?: number;
}

/* ============================================================= OPTION LISTS (RU) */

export const FORMAT_OPTIONS: { value: NtFormat; label: string }[] = [
  { value: "5x5", label: "5x5" },
  { value: "3x3", label: "3x3" },
];

export const GENDER_OPTIONS: { value: NtGender; label: string }[] = [
  { value: "male", label: "Мужская" },
  { value: "female", label: "Женская" },
];

export const COMPOSITION_OPTIONS: {
  value: NtComposition;
  label: string;
  severity: string;
}[] = [
  { value: "main", label: "Основной", severity: "success" },
  { value: "reserve", label: "Запасной", severity: "secondary" },
];
