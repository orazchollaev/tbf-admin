import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type {
  LeaderItem,
  LeaderPayload,
  AchievementItem,
  AchievementPayload,
  SectionItem,
  SectionPayload,
  AboutUsItem,
  AboutUsPayload,
  AboutUsType,
} from "../types";

export const aboutApi = {
  // Leaders — düz dizi (paginasyon yok).
  getLeaders: () => http.get<LeaderItem[]>(ENDPOINTS.about.getLeaders),

  addLeader: (payload: LeaderPayload) =>
    http.post(ENDPOINTS.about.addLeader, payload),

  updateLeader: (payload: LeaderPayload & { id: number }) =>
    http.put(ENDPOINTS.about.updateLeader, payload),

  deleteLeader: (id: number) =>
    http.delete(ENDPOINTS.about.deleteLeader, { params: { id } }),

  // Achievements — düz dizi (paginasyon yok).
  getAchievements: () =>
    http.get<AchievementItem[]>(ENDPOINTS.about.getAchievements),

  addAchievement: (payload: AchievementPayload) =>
    http.post(ENDPOINTS.about.addAchievement, payload),

  updateAchievement: (payload: AchievementPayload & { id: number }) =>
    http.put(ENDPOINTS.about.updateAchievement, payload),

  deleteAchievement: (id: number) =>
    http.delete(ENDPOINTS.about.deleteAchievement(id)),

  // Sections
  getSections: () => http.get<SectionItem[]>(ENDPOINTS.about.getSections),

  getSectionsDropdown: () =>
    http.get<SectionItem[]>(ENDPOINTS.about.sectionsDropdown, {
      params: { lang: "ru" },
    }),

  addSection: (payload: SectionPayload) =>
    http.post(ENDPOINTS.about.addSection, payload),

  updateSection: (payload: SectionPayload) =>
    http.put(ENDPOINTS.about.updateSection, payload),

  deleteSection: (id: number) => http.delete(ENDPOINTS.about.deleteSection(id)),

  // About Us (main / advantages)
  getAboutUs: (type: AboutUsType) =>
    http.get<AboutUsItem[]>(ENDPOINTS.about.getAboutUs, { params: { type } }),

  addAboutUs: (payload: AboutUsPayload) =>
    http.post(ENDPOINTS.about.addAboutUs, payload),

  updateAboutUs: (payload: AboutUsPayload & { id: number }) =>
    http.put(ENDPOINTS.about.updateAboutUs, payload),

  deleteAboutUs: (id: number) => http.delete(ENDPOINTS.about.deleteAboutUs(id)),
};
