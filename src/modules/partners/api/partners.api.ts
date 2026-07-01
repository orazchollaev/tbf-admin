import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { PartnerItem, PartnerPayload } from "../types";

export const partnersApi = {
  /** Tüm partnerleri getirir (sayfasız — düz dizi döner). */
  getAll: () => http.get<PartnerItem[]>(ENDPOINTS.homePage.getAllPartners),

  /** Yeni partner ekler. */
  add: (payload: PartnerPayload) =>
    http.post(ENDPOINTS.homePage.addPartner, payload),

  /** Mevcut partneri günceller (gövdede id ile). */
  update: (payload: PartnerPayload & { id: number }) =>
    http.put(ENDPOINTS.homePage.updatePartner, payload),

  /** Partneri id ile siler (?id= query). */
  remove: (id: number) =>
    http.delete(ENDPOINTS.homePage.deletePartner, { params: { id } }),
};
