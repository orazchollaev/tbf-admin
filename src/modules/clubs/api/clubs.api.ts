import { http } from "@/shared/api";
import type { Club, ClubPayload } from "../types";

/** get-all-clubs sorgu parametreleri (sayfalama + arama). */
export interface GetClubsParams {
  limit?: number;
  page?: number;
  search?: string;
}

/** get-all-clubs yanıtı: sarmalanmış liste + toplam sayı. */
export interface ClubListResponse {
  data: Club[];
  total_count: number;
}

/**
 * Clubs (kulüp) modülünün HTTP çağrıları — /admin/database/* uçları.
 */
export const clubsApi = {
  /** Tüm kulüpleri getirir (limit & page query ile). */
  getAll: (params: GetClubsParams = {}) =>
    http.get<ClubListResponse>("/admin/database/get-all-clubs", { params }),

  /** Yeni kulüp ekler. */
  add: (payload: ClubPayload) => http.post("/admin/database/add-club", payload),

  /** Mevcut kulübü günceller (gövdede id ile). */
  update: (payload: ClubPayload & { id: number }) =>
    http.put("/admin/database/update-club", payload),

  /** Kulübü id ile siler. */
  remove: (id: number) => http.delete(`/admin/database/delete-club/${id}`),
};
