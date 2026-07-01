import { defineStore } from "pinia";
import { ref } from "vue";
import { aboutApi } from "../api/about.api";
import type {
  LeaderItem,
  AchievementItem,
  SectionItem,
  AboutUsItem,
} from "../types";

export const useAboutStore = defineStore("about", () => {
  const leaders = ref<LeaderItem[]>([]);
  const loadingLeaders = ref(false);
  const loadedLeaders = ref(false);

  const achievements = ref<AchievementItem[]>([]);
  const loadingAchievements = ref(false);
  const loadedAchievements = ref(false);

  const sections = ref<SectionItem[]>([]);
  const loadingSections = ref(false);
  const loadedSections = ref(false);

  const mainItems = ref<AboutUsItem[]>([]);
  const loadingMain = ref(false);
  const loadedMain = ref(false);

  const advantagesItems = ref<AboutUsItem[]>([]);
  const loadingAdvantages = ref(false);
  const loadedAdvantages = ref(false);

  async function loadLeaders(): Promise<void> {
    loadingLeaders.value = true;
    try {
      const res = await aboutApi.getLeaders();
      leaders.value = res.data ?? [];
    } catch {
      leaders.value = [];
    } finally {
      loadingLeaders.value = false;
      loadedLeaders.value = true;
    }
  }

  async function removeLeader(id: number): Promise<void> {
    await aboutApi.deleteLeader(id);
    await loadLeaders();
  }

  async function loadAchievements(): Promise<void> {
    loadingAchievements.value = true;
    try {
      const res = await aboutApi.getAchievements();
      achievements.value = res.data ?? [];
    } catch {
      achievements.value = [];
    } finally {
      loadingAchievements.value = false;
      loadedAchievements.value = true;
    }
  }

  async function removeAchievement(id: number): Promise<void> {
    await aboutApi.deleteAchievement(id);
    await loadAchievements();
  }

  async function loadSections(): Promise<void> {
    loadingSections.value = true;
    try {
      const res = await aboutApi.getSections();
      sections.value = (res.data ?? [])
        .slice()
        .sort((a, b) => a.order - b.order);
    } catch {
      sections.value = [];
    } finally {
      loadingSections.value = false;
      loadedSections.value = true;
    }
  }

  async function removeSection(id: number): Promise<void> {
    await aboutApi.deleteSection(id);
    await loadSections();
  }

  async function moveSectionUp(id: number): Promise<void> {
    const idx = sections.value.findIndex((s) => s.id === id);
    if (idx <= 0) return;
    const a = { ...sections.value[idx] };
    const b = { ...sections.value[idx - 1] };
    const tmpOrder = a.order;
    a.order = b.order;
    b.order = tmpOrder;
    sections.value[idx] = a;
    sections.value[idx - 1] = b;
    sections.value = sections.value.slice().sort((x, y) => x.order - y.order);
    await Promise.all([
      aboutApi.updateSection({
        id: a.id,
        name_tm: a.name_tm,
        name_ru: a.name_ru,
        name_en: a.name_en,
        order: a.order,
      }),
      aboutApi.updateSection({
        id: b.id,
        name_tm: b.name_tm,
        name_ru: b.name_ru,
        name_en: b.name_en,
        order: b.order,
      }),
    ]);
  }

  async function moveSectionDown(id: number): Promise<void> {
    const idx = sections.value.findIndex((s) => s.id === id);
    if (idx < 0 || idx >= sections.value.length - 1) return;
    const a = { ...sections.value[idx] };
    const b = { ...sections.value[idx + 1] };
    const tmpOrder = a.order;
    a.order = b.order;
    b.order = tmpOrder;
    sections.value[idx] = a;
    sections.value[idx + 1] = b;
    sections.value = sections.value.slice().sort((x, y) => x.order - y.order);
    await Promise.all([
      aboutApi.updateSection({
        id: a.id,
        name_tm: a.name_tm,
        name_ru: a.name_ru,
        name_en: a.name_en,
        order: a.order,
      }),
      aboutApi.updateSection({
        id: b.id,
        name_tm: b.name_tm,
        name_ru: b.name_ru,
        name_en: b.name_en,
        order: b.order,
      }),
    ]);
  }

  async function loadMain(): Promise<void> {
    loadingMain.value = true;
    try {
      const res = await aboutApi.getAboutUs("main");
      mainItems.value = res.data ?? [];
    } catch {
      mainItems.value = [];
    } finally {
      loadingMain.value = false;
      loadedMain.value = true;
    }
  }

  async function removeMain(id: number): Promise<void> {
    await aboutApi.deleteAboutUs(id);
    await loadMain();
  }

  async function loadAdvantages(): Promise<void> {
    loadingAdvantages.value = true;
    try {
      const res = await aboutApi.getAboutUs("advantages");
      advantagesItems.value = res.data ?? [];
    } catch {
      advantagesItems.value = [];
    } finally {
      loadingAdvantages.value = false;
      loadedAdvantages.value = true;
    }
  }

  async function removeAdvantage(id: number): Promise<void> {
    await aboutApi.deleteAboutUs(id);
    await loadAdvantages();
  }

  return {
    leaders,
    loadingLeaders,
    loadedLeaders,
    loadLeaders,
    removeLeader,

    achievements,
    loadingAchievements,
    loadedAchievements,
    loadAchievements,
    removeAchievement,

    sections,
    loadingSections,
    loadedSections,
    loadSections,
    removeSection,
    moveSectionUp,
    moveSectionDown,

    mainItems,
    loadingMain,
    loadedMain,
    loadMain,
    removeMain,

    advantagesItems,
    loadingAdvantages,
    loadedAdvantages,
    loadAdvantages,
    removeAdvantage,
  };
});
