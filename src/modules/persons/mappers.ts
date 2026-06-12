import {
  GENDER_OPTIONS,
  ROLE_OPTIONS,
  emptyLocalized,
  type Gender,
  type Localized,
  type PersonFormModel,
  type PersonRole,
} from "./types";

/**
 * Çok dilli bir alandan gösterilecek değeri seçer: önce Rusça, yoksa dolu olan
 * ilk dil (tm → en). Hiçbiri yoksa "—".
 */
export function pickLocalized(val: Localized): string {
  return val.ru || val.tk || val.en || "—";
}

/** Rol kodunu Rusça etikete çevirir. */
export function roleLabel(role: PersonRole): string {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
}

/** Cinsiyet kodunu Rusça etikete çevirir. */
export function genderLabel(gender?: Gender): string {
  return GENDER_OPTIONS.find((g) => g.value === gender)?.label ?? "—";
}

/** Boş form modeli (yeni kayıt). */
export function emptyFormModel(): PersonFormModel {
  return {
    name: emptyLocalized(),
    surname: emptyLocalized(),
    patronymic: emptyLocalized(),
    birthDate: null,
    gender: null,
    clubId: null,
    photoPath: null,
    roles: [],
  };
}
