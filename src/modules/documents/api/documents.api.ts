import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { Document, DocumentPayload } from "../types";

export interface GetDocumentsParams {
  category?: number;
}

/**
 * get-all-document sayfalama desteklemiyor (backend tüm belgeleri döner),
 * bu yüzden createCrudApi yerine burada elle tanımlanır.
 */
export const documentsApi = {
  getAll: (params: GetDocumentsParams = {}) =>
    http.get<Document[]>(ENDPOINTS.documents.getAll, { params }),

  add: (payload: DocumentPayload) =>
    http.post(ENDPOINTS.documents.add, payload),

  update: (payload: DocumentPayload & { id: number }) =>
    http.put(ENDPOINTS.documents.update, payload),

  remove: (id: number) => http.delete(ENDPOINTS.documents.remove(id)),
};
