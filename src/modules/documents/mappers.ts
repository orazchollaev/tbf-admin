import { makeLocalized, pickLocalized } from "@/shared/utils/localized";
import type { Document, DocumentPayload, DocumentFormModel } from "./types";
import { emptyLocalized } from "./types";

/** Form modelini API gövdesine çevirir (add/update için). */
export function toDocumentPayload(m: DocumentFormModel): DocumentPayload {
  return {
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    category: m.category,
    file_path: m.filePath ?? "",
    size: m.size,
  };
}

/** Sunucu belgesini form modeline çevirir (düzenleme için). */
export function toFormModel(d: Document): DocumentFormModel {
  return {
    name: makeLocalized(d.name_tm, d.name_ru, d.name_en),
    category: d.category,
    filePath: d.file_path || null,
    size: d.size,
  };
}

/** Belge adından gösterilecek değeri seç (ru → tm → en). */
export function pickDocumentName(d: Document): string {
  return pickLocalized(d.name_ru, d.name_tm, d.name_en);
}

/** Boş form modeli (yeni kayıt). */
export function emptyFormModel(
  defaultCategory: number | null = null,
): DocumentFormModel {
  return {
    name: emptyLocalized(),
    category: defaultCategory,
    filePath: null,
    size: null,
  };
}

/** Dosya boyutunu okunabilir biçime çevirir. */
export function formatFileSize(bytes?: number | null): string {
  if (!bytes) return "—";
  const KB = 1024;
  const MB = KB * 1024;
  if (bytes >= MB) return `${(bytes / MB).toFixed(2)} MB`;
  return `${(bytes / KB).toFixed(2)} KB`;
}
