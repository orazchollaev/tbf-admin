/** Persons (oyuncu / antrenör / hakem) modülüne özgü tipler. */

export type Lang = "tk" | "ru" | "en";

/** Çok dilli metin alanı: her dil için bir değer. */
export type Localized = Record<Lang, string>;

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
  roles: PersonRole[]; // en az 1 zorunlu
}

/** Listede (DataTable) gösterilen kişi kaydı. */
export interface Person {
  id: number;
  name: Localized;
  surname: Localized;
  patronymic: Localized;
  birthDate?: string;
  gender?: Gender;
  clubId?: number;
  clubName?: string;
  photoPath?: string;
  roles: PersonRole[];
  competitions?: string[]; // katıldığı yarışmalar (gatnaşýan ýaryşlary)
}

/** Desteklenen diller (sekme etiketleriyle). */
export const LANGS: { code: Lang; label: string }[] = [
  { code: "tk", label: "Türkmençe" },
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" },
];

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

/** Boş çok dilli alan üretir. */
export const emptyLocalized = (): Localized => ({ tk: "", ru: "", en: "" });
