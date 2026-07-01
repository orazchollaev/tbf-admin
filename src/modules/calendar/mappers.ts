import { makeLocalized, pickLocalized } from "@/shared/utils/localized";
import { toApiDate } from "@/shared/utils/date";
import type { EventItem, EventPayload, EventFormModel } from "./types";
import { emptyLocalized } from "./types";

// Liste sayfası ortak helper'ı buradan içe aktarır (geri uyumluluk).
export { pickLocalized } from "@/shared/utils/localized";

/**
 * Form modeli ile API gövdesi arasındaki dönüşümler.
 * Dikkat: frontend dil eki "tk" iken API "tm" kullanır; date/time string olur.
 */

/** Date'i API'nin beklediği "HH:mm:00" dizesine çevirir. Boşsa "". */
function toApiTime(d: Date | null): string {
  if (!d) return "";
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}:00`;
}

/** "YYYY-MM-DD" dizesini Date'e çevirir. */
function parseApiDate(s?: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** "HH:mm:ss" dizesini (bugünün tarihiyle) Date'e çevirir. */
function parseApiTime(s?: string): Date | null {
  if (!s) return null;
  const [h, m] = s.split(":").map(Number);
  const d = new Date();
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d;
}

/** Form modelini API gövdesine çevirir (add/update için). */
export function toEventPayload(m: EventFormModel): EventPayload {
  return {
    title_tm: m.title.tk,
    title_ru: m.title.ru,
    title_en: m.title.en,
    location_tm: m.location.tk,
    location_ru: m.location.ru,
    location_en: m.location.en,
    type_id: m.typeId ?? 0,
    date: toApiDate(m.date),
    time: toApiTime(m.time),
  };
}

/** Sunucu etkinliğini form modeline çevirir (düzenleme için). */
export function toFormModel(e: EventItem): EventFormModel {
  return {
    title: makeLocalized(e.title_tm, e.title_ru, e.title_en),
    location: makeLocalized(e.location_tm, e.location_ru, e.location_en),
    typeId: e.type_id ?? null,
    date: parseApiDate(e.date),
    time: parseApiTime(e.time),
  };
}

/** Etkinlik başlığından gösterilecek değeri seç (ru → tm → en). */
export function pickEventTitle(e: EventItem): string {
  return pickLocalized(e.title_ru, e.title_tm, e.title_en);
}

/** Etkinlik yerinden gösterilecek değeri seç (ru → tm → en). */
export function pickEventLocation(e: EventItem): string {
  return pickLocalized(e.location_ru, e.location_tm, e.location_en);
}

/** Boş form modeli (yeni kayıt). */
export function emptyFormModel(): EventFormModel {
  return {
    title: emptyLocalized(),
    location: emptyLocalized(),
    typeId: null,
    date: null,
    time: null,
  };
}
