import type { Club, ClubPayload, ClubFormModel, Localized } from "./types";
import { emptyLocalized } from "./types";

/**
 * Form modeli ile API gövdesi arasındaki dönüşümler.
 * Dikkat: frontend dil eki "tk" iken API "tm" kullanır.
 */

/** Form modelini API gövdesine çevirir (add/update için). */
export function toClubPayload(m: ClubFormModel): ClubPayload {
  return {
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    short_name_tm: m.shortName.tk,
    short_name_ru: m.shortName.ru,
    short_name_en: m.shortName.en,
    long_name_tm: m.longName.tk,
    long_name_ru: m.longName.ru,
    long_name_en: m.longName.en,
    address_tm: m.location.tk,
    address_ru: m.location.ru,
    address_en: m.location.en,
    gym_tm: m.trainingHall.tk,
    gym_ru: m.trainingHall.ru,
    gym_en: m.trainingHall.en,
    contacts: m.socials
      .filter((s) => s.value.trim() !== "")
      .map((s) => ({ type: s.type, value: s.value.trim() })),
    image_path: m.logoPath ?? "",
    year_founded: m.foundedDate ? m.foundedDate.getFullYear() : 0,
  };
}

const localized = (tm: string, ru: string, en: string): Localized => ({
  tk: tm ?? "",
  ru: ru ?? "",
  en: en ?? "",
});

/** Sunucu kulübünü form modeline çevirir (düzenleme için). */
export function toFormModel(c: Club): ClubFormModel {
  return {
    name: localized(c.name_tm, c.name_ru, c.name_en),
    shortName: localized(c.short_name_tm, c.short_name_ru, c.short_name_en),
    longName: localized(c.long_name_tm, c.long_name_ru, c.long_name_en),
    location: localized(c.address_tm, c.address_ru, c.address_en),
    trainingHall: localized(c.gym_tm, c.gym_ru, c.gym_en),
    socials: (c.contacts ?? []).map((s) => ({ type: s.type, value: s.value })),
    logoPath: c.image_path || null,
    foundedDate: c.year_founded ? new Date(c.year_founded, 0, 1) : null,
  };
}

/**
 * Çok dilli bir alandan gösterilecek değeri seçer: önce Rusça, yoksa dolu olan
 * ilk dil (tm → en). Hiçbiri yoksa "—".
 */
export function pickLocalized(ru?: string, tm?: string, en?: string): string {
  return ru || tm || en || "—";
}

/** Kulüp adından gösterilecek değeri seç (ru → tm → en). */
export function pickClubName(c: Club): string {
  return pickLocalized(c.name_ru, c.name_tm, c.name_en);
}

/** Boş form modeli (yeni kayıt). */
export function emptyFormModel(): ClubFormModel {
  return {
    name: emptyLocalized(),
    shortName: emptyLocalized(),
    longName: emptyLocalized(),
    location: emptyLocalized(),
    trainingHall: emptyLocalized(),
    socials: [],
    logoPath: null,
    foundedDate: null,
  };
}
