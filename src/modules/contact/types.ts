export interface ContactItem {
  address_tm: string;
  address_en: string;
  address_ru: string;
  work_graphic_tm: string;
  work_graphic_en: string;
  work_graphic_ru: string;
  phone_number: string;
  email: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

export interface SocialItem {
  id?: number;
  image_path: string;
  link: string;
  name: string;
}

export const SOCIAL_PLATFORMS = [
  {
    key: "facebook",
    label: "Facebook",
    icon: "pi pi-facebook",
    color: "#1877F2",
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: "pi pi-instagram",
    color: "#E1306C",
  },
  {
    key: "twitter",
    label: "Twitter / X",
    icon: "pi pi-twitter",
    color: "#000000",
  },
  { key: "youtube", label: "YouTube", icon: "pi pi-youtube", color: "#FF0000" },
  {
    key: "telegram",
    label: "Telegram",
    icon: "pi pi-telegram",
    color: "#229ED9",
  },
  { key: "tiktok", label: "TikTok", icon: "pi pi-tiktok", color: "#010101" },
] as const;

export type SocialPlatformKey = (typeof SOCIAL_PLATFORMS)[number]["key"];
