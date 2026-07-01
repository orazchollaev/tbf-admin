/** Documents (resmi maglumatlar) modülüne özgü tipler. */

import type { Localized } from "@/shared/types/lang";

export type { Lang, Localized } from "@/shared/types/lang";
export { LANGS } from "@/shared/types/lang";
export { emptyLocalized } from "@/shared/utils/localized";

/** Belge ekleme/düzenleme formunun reaktif modeli (camelCase, dil eki: tk). */
export interface DocumentFormModel {
  name: Localized; // en az 1 dil zorunlu
  category: number | null; // zorunlu
  filePath: string | null; // yüklenen dosyanın sunucu yolu (zorunlu)
  size: number | null;
}

/**
 * API gövdesi (snake_case, dil eki: tm/ru/en). add-document & update-document
 * bunu gönderir, get-all-document bunu (id ile) döndürür.
 */
export interface DocumentPayload {
  name_tm: string;
  name_ru: string;
  name_en: string;
  category: number | null;
  file_path: string;
  size: number | null;
}

/** Sunucudan dönen belge (id'li). */
export interface Document extends DocumentPayload {
  id: number;
  created_at?: string;
}

/** Belge kategorileri (backend "category" integer'ına karşılık gelir). */
export const DOCUMENT_CATEGORIES: { id: number; label: string }[] = [
  { id: 1, label: "Учредительные" },
  { id: 2, label: "Документы ФИБА" },
  { id: 3, label: "Регламенты" },
  { id: 4, label: "Положения" },
  { id: 5, label: "Официальные правила" },
  { id: 6, label: "Постановления Конференции и Совета" },
  { id: 7, label: "Судьям" },
  { id: 8, label: "Тренерам" },
  { id: 9, label: "Другие" },
];
