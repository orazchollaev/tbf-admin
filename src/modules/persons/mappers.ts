import { makeLocalized, pickLocalized } from "@/shared/utils/localized";
import { toApiDate } from "@/shared/utils/date";

export { pickLocalized } from "@/shared/utils/localized";
import {
  GENDER_OPTIONS,
  ROLE_OPTIONS,
  emptyLocalized,
  type Gender,
  type Person,
  type PersonFormModel,
  type PersonPayload,
  type PersonRole,
} from "./types";

export function toPersonPayload(m: PersonFormModel): PersonPayload {
  return {
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    surname_tm: m.surname.tk,
    surname_ru: m.surname.ru,
    surname_en: m.surname.en,
    patronymic_tm: m.patronymic.tk,
    patronymic_ru: m.patronymic.ru,
    patronymic_en: m.patronymic.en,
    birthday: toApiDate(m.birthDate),
    gender: m.gender ?? "",
    club_id: m.clubId ?? 0,
    image_path: m.photoPath ?? "",
    fiba_link: m.fibaLink.trim(),
    player: m.roles.includes("player"),
    coach: m.roles.includes("coach"),
    referee: m.roles.includes("referee"),
    is_deactivated: m.isDeactivated,
  };
}

export function toFormModel(p: Person): PersonFormModel {
  return {
    name: makeLocalized(p.name_tm, p.name_ru, p.name_en),
    surname: makeLocalized(p.surname_tm, p.surname_ru, p.surname_en),
    patronymic: makeLocalized(
      p.patronymic_tm,
      p.patronymic_ru,
      p.patronymic_en,
    ),
    birthDate: p.birthday ? new Date(p.birthday) : null,
    gender: (p.gender as Gender) || null,
    clubId: p.club_id || null,
    photoPath: p.image_path || null,
    fibaLink: p.fiba_link ?? "",
    roles: rolesOf(p),
    isDeactivated: p.is_deactivated ?? false,
  };
}

export function rolesOf(p: Person): PersonRole[] {
  const roles: PersonRole[] = [];
  if (p.player) roles.push("player");
  if (p.coach) roles.push("coach");
  if (p.referee) roles.push("referee");
  return roles;
}

export function pickPersonFullName(p: Person): string {
  const surname = pickLocalized(p.surname_ru, p.surname_tm, p.surname_en);
  const name = pickLocalized(p.name_ru, p.name_tm, p.name_en);
  return `${surname} ${name}`.trim();
}

export function roleLabel(role: PersonRole): string {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
}

export function genderLabel(gender?: string): string {
  return GENDER_OPTIONS.find((g) => g.value === gender)?.label ?? "—";
}

export function emptyFormModel(): PersonFormModel {
  return {
    name: emptyLocalized(),
    surname: emptyLocalized(),
    patronymic: emptyLocalized(),
    birthDate: null,
    gender: null,
    clubId: null,
    photoPath: null,
    fibaLink: "",
    roles: [],
    isDeactivated: false,
  };
}
