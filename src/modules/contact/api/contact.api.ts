import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { ContactItem, SocialItem } from "../types";

export const contactApi = {
  get: () => http.get<ContactItem>(ENDPOINTS.contact.get),

  update: (payload: {
    address_tm: string;
    address_ru: string;
    address_en: string;
    work_graphic_tm: string;
    work_graphic_ru: string;
    work_graphic_en: string;
    phone_number: string;
    email: string;
    latitude: number;
    longitude: number;
  }) => http.put(ENDPOINTS.contact.update, payload),

  getSocials: () => http.get<SocialItem[]>(ENDPOINTS.contact.getSocials),

  addSocial: (payload: SocialItem) =>
    http.post(ENDPOINTS.contact.addSocial, payload),

  updateSocial: (payload: SocialItem) =>
    http.put(ENDPOINTS.contact.updateSocial, payload),

  deleteSocial: (id: number) => http.delete(ENDPOINTS.contact.deleteSocial(id)),
};
