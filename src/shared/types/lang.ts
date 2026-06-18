/**
 * Çok dilli içerik için ortak tipler ve dil listesi.
 * Frontend dil eki "tk" kullanır; API "tm" kullanır (mapper'larda çevrilir).
 */

export type Lang = "tk" | "ru" | "en";

/** Çok dilli metin alanı: her dil için bir değer. */
export type Localized = Record<Lang, string>;

/** Desteklenen diller (sekme / seçici etiketleriyle). */
export const LANGS: { code: Lang; label: string }[] = [
  { code: "tk", label: "Türkmençe" },
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" },
];
