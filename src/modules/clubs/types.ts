/** Clubs (kulüp) modülüne özgü tipler. */

import type { Localized } from "@/shared/types/lang";

export type { Lang, Localized } from "@/shared/types/lang";
export { LANGS } from "@/shared/types/lang";
export { emptyLocalized } from "@/shared/utils/localized";

/** Sosyal bağlantı / iletişim satırı (dinamik liste). API'de "contacts". */
export interface Social {
  type: string; // phone | email | instagram | ...
  value: string;
}

/** Kulüp ekleme/düzenleme formunun reaktif modeli (camelCase, dil eki: tk). */
export interface ClubFormModel {
  name: Localized; // en az 1 dil zorunlu
  shortName: Localized;
  longName: Localized;
  location: Localized;
  trainingHall: Localized;
  socials: Social[];
  logoPath: string | null; // yüklenen logonun sunucu yolu (zorunlu)
  foundedDate: Date | null;
}

/**
 * API gövdesi (snake_case, dil eki: tm/ru/en). add-club & update-club bunu
 * gönderir, get-all-clubs bunu (id ile) döndürür.
 */
export interface ClubPayload {
  name_tm: string;
  name_ru: string;
  name_en: string;
  short_name_tm: string;
  short_name_ru: string;
  short_name_en: string;
  long_name_tm: string;
  long_name_ru: string;
  long_name_en: string;
  address_tm: string;
  address_ru: string;
  address_en: string;
  gym_tm: string;
  gym_ru: string;
  gym_en: string;
  contacts: Social[];
  image_path: string;
  year_founded: number;
}

/** Sunucudan dönen kulüp (id'li). */
export interface Club extends ClubPayload {
  id: number;
  player_count?: number;
}

/** Sosyal bağlantı türü seçenekleri (ikon = PrimeIcons). */
export const SOCIAL_TYPES: { label: string; value: string; icon: string }[] = [
  { label: "Телефон", value: "phone", icon: "pi pi-phone" },
  { label: "Эл. почта", value: "email", icon: "pi pi-envelope" },
  { label: "Веб-сайт", value: "website", icon: "pi pi-globe" },
  { label: "Instagram", value: "instagram", icon: "pi pi-instagram" },
  { label: "Facebook", value: "facebook", icon: "pi pi-facebook" },
  { label: "YouTube", value: "youtube", icon: "pi pi-youtube" },
  { label: "Twitter (X)", value: "twitter", icon: "pi pi-twitter" },
  { label: "TikTok", value: "tiktok", icon: "pi pi-hashtag" },
  { label: "Telegram", value: "telegram", icon: "pi pi-telegram" },
  { label: "WhatsApp", value: "whatsapp", icon: "pi pi-whatsapp" },
  { label: "LinkedIn", value: "linkedin", icon: "pi pi-linkedin" },
];
