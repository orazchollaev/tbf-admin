import { makeLocalized, emptyLocalized } from "@/shared/utils/localized";
import type { NewsItem, NewsPayload, NewsFormModel } from "./types";

export function toFormModel(item: NewsItem): NewsFormModel {
  return {
    title: makeLocalized(item.title_tm, item.title_ru, item.title_en),
    briefDes: makeLocalized(
      item.brief_des_tm,
      item.brief_des_ru,
      item.brief_des_en,
    ),
    description: makeLocalized(
      item.description_tm,
      item.description_ru,
      item.description_en,
    ),
    date: item.date ? new Date(item.date) : null,
    imagePath: item.image_path || null,
    status: item.status,
    category: item.category,
  };
}

export function toPayload(m: NewsFormModel, id?: number): NewsPayload {
  return {
    ...(id !== undefined ? { id } : {}),
    title_tm: m.title.tk,
    title_ru: m.title.ru,
    title_en: m.title.en,
    brief_des_tm: m.briefDes.tk,
    brief_des_ru: m.briefDes.ru,
    brief_des_en: m.briefDes.en,
    description_tm: m.description.tk,
    description_ru: m.description.ru,
    description_en: m.description.en,
    date: m.date ? m.date.toISOString().split("T")[0]! : "",
    image_path: m.imagePath ?? "",
    status: m.status,
    category: m.category,
  };
}

export function emptyFormModel(): NewsFormModel {
  return {
    title: emptyLocalized(),
    briefDes: emptyLocalized(),
    description: emptyLocalized(),
    date: null,
    imagePath: null,
    status: 1,
    category: null,
  };
}
