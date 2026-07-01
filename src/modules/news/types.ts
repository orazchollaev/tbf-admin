import type { Localized } from "@/shared/types/lang";

/** API'den gelen haber kaydı. */
export interface NewsItem {
  id: number;
  title_tm: string;
  title_ru: string;
  title_en: string;
  brief_des_tm: string;
  brief_des_ru: string;
  brief_des_en: string;
  description_tm: string;
  description_ru: string;
  description_en: string;
  date: string;
  image_path: string;
  status: number | null;
  category: number | null;
  view_count?: number | null;
}

/** API'ye gönderilen haber verisi. */
export interface NewsPayload {
  id?: number;
  title_tm: string;
  title_ru: string;
  title_en: string;
  brief_des_tm: string;
  brief_des_ru: string;
  brief_des_en: string;
  description_tm: string;
  description_ru: string;
  description_en: string;
  date: string;
  image_path: string;
  status: number | null;
  category: number | null;
}

/** Form state (frontend lang "tk"). */
export interface NewsFormModel {
  title: Localized;
  briefDes: Localized;
  description: Localized;
  date: Date | null;
  imagePath: string | null;
  status: number | null;
  category: number | null;
}

export const NEWS_CATEGORIES = [
  { id: 1, label: "Турниры" },
  { id: 2, label: "Сборная" },
  { id: 3, label: "Молодёжь" },
  { id: 4, label: "Международные" },
] as const;

export const NEWS_CATEGORY_TABS = [
  { id: 0, label: "Все" },
  ...NEWS_CATEGORIES,
] as const;

export const NEWS_STATUSES = [
  { id: 1, label: "Опубликовано" },
  { id: 2, label: "Черновик" },
] as const;

export function getCategoryLabel(id: number | null): string {
  const cat = NEWS_CATEGORIES.find((c) => c.id === id);
  return cat?.label ?? "—";
}

export function getStatusLabel(id: number | null): string {
  const s = NEWS_STATUSES.find((s) => s.id === id);
  return s?.label ?? "—";
}
