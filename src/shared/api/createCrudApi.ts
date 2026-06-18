import { http } from "./http";
import type { GetListParams, ListResponse } from "@/shared/types/api";

/** Bir entity'nin CRUD uç noktaları. */
export interface CrudEndpoints {
  getAll: string;
  add: string;
  update: string;
  remove: (id: number) => string;
}

/**
 * Verilen uç noktalardan standart CRUD api'si üretir (getAll/add/update/remove).
 * Modüller bu fabrikayı çağırır; çağrı imzaları tüm modüllerde aynıdır.
 *
 *   export const clubsApi = createCrudApi<Club, ClubPayload>(ENDPOINTS.clubs);
 */
export function createCrudApi<T, P>(e: CrudEndpoints) {
  return {
    /** Tüm kayıtları getirir (limit & page & search query ile). */
    getAll: (params: GetListParams = {}) =>
      http.get<ListResponse<T>>(e.getAll, { params }),

    /** Yeni kayıt ekler. */
    add: (payload: P) => http.post(e.add, payload),

    /** Mevcut kaydı günceller (gövdede id ile). */
    update: (payload: P & { id: number }) => http.put(e.update, payload),

    /** Kaydı id ile siler. */
    remove: (id: number) => http.delete(e.remove(id)),
  };
}
