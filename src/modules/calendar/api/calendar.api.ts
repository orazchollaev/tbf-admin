import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { EventItem, EventPayload } from "../types";

/** get-all-events sarmalanmış yanıtı (data değil, events alanı). */
export interface EventListResponse {
  events: EventItem[];
  total_count: number;
}

export interface EventListParams {
  limit?: number;
  page?: number;
}

export const calendarApi = {
  /** Etkinlikleri sayfalı getirir. */
  getAll: (params: EventListParams = {}) =>
    http.get<EventListResponse>(ENDPOINTS.homePage.getAllEvents, { params }),

  /** Yeni etkinlik ekler. */
  add: (payload: EventPayload) =>
    http.post(ENDPOINTS.homePage.addEvent, payload),

  /** Mevcut etkinliği günceller (gövdede id ile). */
  update: (payload: EventPayload & { id: number }) =>
    http.put(ENDPOINTS.homePage.updateEvent, payload),

  /** Etkinliği id ile siler (?id= query). */
  remove: (id: number) =>
    http.delete(ENDPOINTS.homePage.deleteEvent, { params: { id } }),
};
