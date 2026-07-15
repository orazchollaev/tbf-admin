import type { Localized } from "@/shared/types/lang";

export type AboutUsType = "main" | "advantages";

export interface Contacts {
  email_address: string;
  phone_number: string;
}

export interface LeaderItem {
  id: number;
  name_tm: string;
  name_ru: string;
  name_en: string;
  photo_path: string;
  position: string | null;
  achievement_tm: string;
  achievement_ru: string;
  achievement_en: string;
  contacts: Contacts;
  section: SectionItem;
  section_id: number | null;
}

export interface LeaderPayload {
  id?: number;
  name_tm: string;
  name_ru: string;
  name_en: string;
  photo_path: string;
  position: string | null;
  achievement_tm: string;
  achievement_ru: string;
  achievement_en: string;
  contacts: Contacts;
  section_id: number | null;
}

export interface AchievementItem {
  id: number;
  title_tm: string;
  title_ru: string;
  title_en: string;
  description_tm: string;
  description_ru: string;
  description_en: string;
  image_path: string;
  year: number | null;
}

export interface AchievementPayload {
  id?: number;
  title_tm: string;
  title_ru: string;
  title_en: string;
  description_tm: string;
  description_ru: string;
  description_en: string;
  image_path: string;
  year: number | null;
}

export interface LeaderFormModel {
  name: Localized;
  achievement: Localized;
  /** Serbest metin: dropdown'dan seçilebilir veya elle yazılabilir. */
  position: string | null;
  photoPath: string | null;
  sectionId: number | null;
  contacts: {
    emailAddress: string;
    phoneNumber: string;
  };
}

export interface AchievementFormModel {
  title: Localized;
  description: Localized;
  year: number | null;
  imagePath: string | null;
}

export interface SectionItem {
  id: number;
  name_en: string;
  name_ru: string;
  name_tm: string;
  order: number;
}

export interface SectionPayload {
  id?: number;
  name_en: string;
  name_ru: string;
  name_tm: string;
  order: number;
}

export interface SectionFormModel {
  name: Localized;
  order: number;
}

export interface AboutUsItem {
  id: number;
  title_en: string;
  title_ru: string;
  title_tm: string;
  description_en: string;
  description_ru: string;
  description_tm: string;
  image_path: string;
  type: AboutUsType;
}

export interface AboutUsPayload {
  id?: number;
  title_en: string;
  title_ru: string;
  title_tm: string;
  description_en: string;
  description_ru: string;
  description_tm: string;
  image_path: string;
  type: AboutUsType;
}

export interface AboutUsFormModel {
  title: Localized;
  description: Localized;
  imagePath: string | null;
  type: AboutUsType;
}

export const LEADERSHIP_POSITIONS = [
  { id: 1, label: "Президент" },
  { id: 2, label: "Вице-президент" },
  { id: 3, label: "Генеральный секретарь" },
  { id: 4, label: "Главный тренер" },
] as const;

export function getPositionLabel(id: number | null): string {
  return LEADERSHIP_POSITIONS.find((p) => p.id === id)?.label ?? "—";
}
