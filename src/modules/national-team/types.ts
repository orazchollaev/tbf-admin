/** Milli takım (Türkmenistan) modülüne özgü tipler. */

/* ============================================================= ENUMS / UNIONS */

/** Oyun formatı — turnuva GameType ile aynı değerler. */
export type NtFormat = "5x5" | "3x3" | "mini5x5";

/** Yaş kategorisi. */
export type NtType = "senior" | "u18" | "u16" | "u14" | "u12" | "u10";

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
  { value: "mini5x5", label: "Мини 5x5" },
];

export const TYPE_OPTIONS: { value: NtType; label: string }[] = [
  { value: "senior", label: "Взрослая" },
  { value: "u18", label: "U18" },
  { value: "u16", label: "U16" },
  { value: "u14", label: "U14" },
  { value: "u12", label: "U12" },
  { value: "u10", label: "U10" },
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
