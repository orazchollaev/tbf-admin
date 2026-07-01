/** Etkinlik takvimi (ana sayfa) modülüne özgü tipler. */

import type { Localized } from "@/shared/types/lang";

export type { Lang, Localized } from "@/shared/types/lang";
export { emptyLocalized } from "@/shared/utils/localized";

/**
 * API gövdesi (snake_case, dil eki: tm/ru/en). add-event & update-event bunu
 * gönderir. date "YYYY-MM-DD", time "HH:mm:ss" biçiminde.
 */
export interface EventPayload {
  title_tm: string;
  title_ru: string;
  title_en: string;
  location_tm: string;
  location_ru: string;
  location_en: string;
  type_id: number;
  date: string;
  time: string;
}

/** Sunucudan dönen etkinlik (id'li). */
export interface EventItem extends EventPayload {
  id: number;
}

/** Etkinlik ekleme/düzenleme formunun reaktif modeli (camelCase, dil eki: tk). */
export interface EventFormModel {
  title: Localized; // en az 1 dil zorunlu
  location: Localized; // en az 1 dil zorunlu
  typeId: number | null;
  date: Date | null;
  time: Date | null;
}
