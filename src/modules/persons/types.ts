/** Persons (oyuncu / antrenör / hakem) modülüne özgü tipler. */

import type { Localized } from "@/shared/types/lang";

export type { Lang, Localized } from "@/shared/types/lang";
export { LANGS } from "@/shared/types/lang";
export { emptyLocalized } from "@/shared/utils/localized";

/** Cinsiyet. */
export type Gender = "male" | "female";

/** Kişi rolü — bir kişi birden fazla rolde olabilir. */
export type PersonRole = "player" | "coach" | "referee";

/** Kişi ekleme/düzenleme formunun reaktif modeli (camelCase, dil eki: tk). */
export interface PersonFormModel {
  name: Localized; // en az 1 dil zorunlu
  surname: Localized; // en az 1 dil zorunlu
  patronymic: Localized; // en az 1 dil zorunlu
  birthDate: Date | null; // zorunlu
  gender: Gender | null; // zorunlu
  clubId: number | null; // opsiyonel
  photoPath: string | null; // opsiyonel
  fibaLink: string; // opsiyonel (FIBA profil bağlantısı)
  roles: PersonRole[]; // en az 1 zorunlu
  isDeactivated: boolean;
}

export interface PersonPayload {
  name_tm: string;
  name_ru: string;
  name_en: string;
  surname_tm: string;
  surname_ru: string;
  surname_en: string;
  patronymic_tm: string;
  patronymic_ru: string;
  patronymic_en: string;
  birthday: string;
  gender: string;
  club_id: number;
  image_path: string;
  fiba_link: string;
  player: boolean;
  coach: boolean;
  referee: boolean;
  is_deactivated: boolean;
}

/** Sunucudan dönen kişi (id'li + kulüp adı). */
export interface Person extends PersonPayload {
  id: number;
  club_name_tm?: string;
  club_name_ru?: string;
  club_name_en?: string;
  club_logo?: string;
  is_national?: boolean;
}

/** Rol seçenekleri (checkbox). */
export const ROLE_OPTIONS: { value: PersonRole; label: string }[] = [
  { value: "player", label: "Игрок" },
  { value: "coach", label: "Тренер" },
  { value: "referee", label: "Судья" },
];

/** Cinsiyet seçenekleri. */
export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
];
