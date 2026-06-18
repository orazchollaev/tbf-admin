import { LANGS, type Localized } from "@/shared/types/lang";

/** Boş çok dilli alan üretir (yeni kayıt). */
export const emptyLocalized = (): Localized => ({ tk: "", ru: "", en: "" });

/**
 * API alanlarından (tm/ru/en) form Localized değeri üretir.
 * Dikkat: parametre sırası API ekleriyle aynı (tm → ru → en).
 */
export const makeLocalized = (
  tm?: string,
  ru?: string,
  en?: string,
): Localized => ({ tk: tm ?? "", ru: ru ?? "", en: en ?? "" });

/**
 * Çok dilli bir alandan gösterilecek değeri seçer: önce Rusça, yoksa dolu olan
 * ilk dil (tm → en). Hiçbiri yoksa "—".
 */
export function pickLocalized(ru?: string, tm?: string, en?: string): string {
  return ru || tm || en || "—";
}

/** Çok dilli alan en az bir dilde dolu mu. */
export function hasAnyLang(val: Localized): boolean {
  return LANGS.some((l) => val[l.code].trim() !== "");
}

/** Her dil için dolu/boş durumunu döndürür (chip göstergesi). */
export function langStatus(val: Localized) {
  return LANGS.map((l) => ({ ...l, filled: val[l.code].trim() !== "" }));
}
