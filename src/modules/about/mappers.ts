import { makeLocalized, emptyLocalized } from "@/shared/utils/localized";
import { LEADERSHIP_POSITIONS } from "./types";
import type {
  LeaderItem,
  LeaderPayload,
  LeaderFormModel,
  AchievementItem,
  AchievementPayload,
  AchievementFormModel,
  SectionItem,
  SectionPayload,
  SectionFormModel,
  AboutUsItem,
  AboutUsPayload,
  AboutUsFormModel,
  AboutUsType,
} from "./types";

export function leaderToFormModel(item: LeaderItem): LeaderFormModel {
  const positionId =
    LEADERSHIP_POSITIONS.find((p) => p.label === item.position)?.id ?? null;
  return {
    name: makeLocalized(item.name_tm, item.name_ru, item.name_en),
    achievement: makeLocalized(
      item.achievement_tm,
      item.achievement_ru,
      item.achievement_en,
    ),
    position: positionId,
    photoPath: item.photo_path || null,
    sectionId: item.section_id ?? null,
    contacts: {
      emailAddress: item.contacts?.email_address ?? "",
      phoneNumber: item.contacts?.phone_number ?? "",
    },
  };
}

export function leaderToPayload(
  m: LeaderFormModel,
  id?: number,
): LeaderPayload {
  const positionLabel =
    LEADERSHIP_POSITIONS.find((p) => p.id === m.position)?.label ?? null;
  return {
    ...(id !== undefined ? { id } : {}),
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    achievement_tm: m.achievement.tk,
    achievement_ru: m.achievement.ru,
    achievement_en: m.achievement.en,
    position: positionLabel,
    photo_path: m.photoPath ?? "",
    section_id: m.sectionId,
    contacts: {
      email_address: m.contacts.emailAddress,
      phone_number: m.contacts.phoneNumber,
    },
  };
}

export function emptyLeaderFormModel(): LeaderFormModel {
  return {
    name: emptyLocalized(),
    achievement: emptyLocalized(),
    position: null,
    photoPath: null,
    sectionId: null,
    contacts: { emailAddress: "", phoneNumber: "" },
  };
}

export function achievementToFormModel(
  item: AchievementItem,
): AchievementFormModel {
  return {
    title: makeLocalized(item.title_tm, item.title_ru, item.title_en),
    description: makeLocalized(
      item.description_tm,
      item.description_ru,
      item.description_en,
    ),
    year: item.year,
    imagePath: item.image_path || null,
  };
}

export function achievementToPayload(
  m: AchievementFormModel,
  id?: number,
): AchievementPayload {
  return {
    ...(id !== undefined ? { id } : {}),
    title_tm: m.title.tk,
    title_ru: m.title.ru,
    title_en: m.title.en,
    description_tm: m.description.tk,
    description_ru: m.description.ru,
    description_en: m.description.en,
    year: m.year,
    image_path: m.imagePath ?? "",
  };
}

export function emptyAchievementFormModel(): AchievementFormModel {
  return {
    title: emptyLocalized(),
    description: emptyLocalized(),
    year: null,
    imagePath: null,
  };
}

export function sectionToFormModel(item: SectionItem): SectionFormModel {
  return {
    name: makeLocalized(item.name_tm, item.name_ru, item.name_en),
    order: item.order ?? 0,
  };
}

export function sectionToPayload(
  m: SectionFormModel,
  id?: number,
): SectionPayload {
  return {
    ...(id !== undefined ? { id } : {}),
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    order: m.order,
  };
}

export function emptySectionFormModel(): SectionFormModel {
  return { name: emptyLocalized(), order: 0 };
}

export function aboutUsToFormModel(item: AboutUsItem): AboutUsFormModel {
  return {
    title: makeLocalized(item.title_tm, item.title_ru, item.title_en),
    description: makeLocalized(
      item.description_tm,
      item.description_ru,
      item.description_en,
    ),
    imagePath: item.image_path || null,
    type: item.type,
  };
}

export function aboutUsToPayload(
  m: AboutUsFormModel,
  id?: number,
): AboutUsPayload {
  return {
    ...(id !== undefined ? { id } : {}),
    title_tm: m.title.tk,
    title_ru: m.title.ru,
    title_en: m.title.en,
    description_tm: m.description.tk,
    description_ru: m.description.ru,
    description_en: m.description.en,
    image_path: m.imagePath ?? "",
    type: m.type,
  };
}

export function emptyAboutUsFormModel(type: AboutUsType): AboutUsFormModel {
  return {
    title: emptyLocalized(),
    description: emptyLocalized(),
    imagePath: null,
    type,
  };
}
