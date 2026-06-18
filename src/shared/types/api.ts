/** Liste (get-all-*) uçları için ortak istek/yanıt tipleri. */

/** Sayfalama + arama query parametreleri. */
export interface GetListParams {
  limit?: number;
  page?: number;
  search?: string;
}

/** Sarmalanmış liste yanıtı: kayıtlar + toplam sayı. */
export interface ListResponse<T> {
  data: T[];
  total_count: number;
}
