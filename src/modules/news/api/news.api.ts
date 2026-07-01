import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { NewsItem, NewsPayload } from "../types";

export interface NewsListResponse {
  news: NewsItem[];
  total_count: number;
}

export interface NewsListParams {
  limit?: number;
  page?: number;
  category?: number;
}

export const newsApi = {
  getAll: (params: NewsListParams = {}) =>
    http.get<NewsListResponse>(ENDPOINTS.news.getAll, { params }),

  add: (payload: NewsPayload) => http.post(ENDPOINTS.news.add, payload),

  update: (payload: NewsPayload & { id: number }) =>
    http.put(ENDPOINTS.news.update, payload),

  remove: (id: number) =>
    http.delete(ENDPOINTS.news.remove, { params: { id } }),
};
