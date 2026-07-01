<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import Button from "primevue/button";
import Tag from "primevue/tag";
import ProgressSpinner from "primevue/progressspinner";
import { useTournamentStore } from "../store/tournament.store";
import { pickName } from "../mappers";
import { tournamentLogoSrc, formatDateRange } from "../utils/display";
import { STATUS_OPTIONS, GAME_TYPE_OPTIONS } from "../types";
import OverviewTab from "../components/detail/OverviewTab.vue";
import CategoriesTab from "../components/detail/CategoriesTab.vue";
import CourtsTab from "../components/detail/CourtsTab.vue";
import TeamsTab from "../components/detail/TeamsTab.vue";
import FormatsTab from "../components/detail/FormatsTab.vue";
import ResultsTab from "../components/detail/ResultsTab.vue";
import StandingsTab from "../components/detail/StandingsTab.vue";

const route = useRoute();
const router = useRouter();
const store = useTournamentStore();

const VALID_TABS = [
  "overview",
  "categories",
  "courts",
  "teams",
  "formats",
  "results",
  "standings",
] as const;
const activeTab = computed({
  get() {
    const q = route.query.tab as string | undefined;
    return VALID_TABS.includes(q as (typeof VALID_TABS)[number])
      ? q!
      : "overview";
  },
  set(val: string) {
    router.replace({ query: { ...route.query, tab: val } });
  },
});

const t = computed(() => store.tournament);
const statusMeta = computed(() =>
  STATUS_OPTIONS.find((s) => s.value === t.value?.status),
);
const gameTypeLabel = computed(
  () => GAME_TYPE_OPTIONS.find((g) => g.value === t.value?.game_type)?.label,
);

const overviewTabRef = ref<InstanceType<typeof OverviewTab> | null>(null);

onMounted(() => {
  store.loadDetail(Number(route.params.id));
});

const TABS = [
  { value: "overview", label: "Обзор", icon: "pi pi-chart-bar" },
  { value: "categories", label: "Категории", icon: "pi pi-sitemap" },
  { value: "courts", label: "Площадки", icon: "pi pi-map-marker" },
  { value: "teams", label: "Команды", icon: "pi pi-users" },
  { value: "formats", label: "Форматы", icon: "pi pi-sliders-h" },
  { value: "results", label: "Результаты", icon: "pi pi-flag" },
  { value: "standings", label: "Таблица", icon: "pi pi-list" },
];
</script>

<template>
  <section class="t-detail">
    <div v-if="store.loading && !t" class="t-detail__loading">
      <ProgressSpinner />
    </div>

    <div v-else-if="!t" class="t-detail__missing">
      <i class="pi pi-exclamation-triangle" />
      <p>Турнир не найден.</p>
      <Button label="К списку" @click="router.push({ name: 'tournaments' })" />
    </div>

    <template v-else>
      <header class="t-detail__header">
        <Button
          icon="pi pi-arrow-left"
          severity="secondary"
          text
          rounded
          aria-label="Назад"
          @click="router.push({ name: 'tournaments' })"
        />
        <div class="t-detail__logo">
          <img
            v-if="tournamentLogoSrc(t.image_path)"
            :src="tournamentLogoSrc(t.image_path)"
            alt=""
          />
          <i v-else class="pi pi-trophy" />
        </div>
        <div class="t-detail__heading">
          <div class="t-detail__title-row">
            <h2 class="t-detail__title">{{ pickName(t.name) }}</h2>
            <Tag :value="statusMeta?.label" :severity="statusMeta?.severity" />
          </div>
          <div class="t-detail__meta">
            <span
              ><i class="pi pi-calendar" />
              {{ formatDateRange(t.start_date, t.end_date) }}</span
            >
            <span><i class="pi pi-flag" /> {{ gameTypeLabel }}</span>
            <span><i class="pi pi-hashtag" /> {{ t.season }}</span>
          </div>
        </div>
        <Button
          label="Редактировать"
          icon="pi pi-pencil"
          size="small"
          class="t-detail__edit-btn"
          @click="overviewTabRef?.openEdit()"
        />
      </header>

      <Tabs v-model:value="activeTab" class="t-detail__tabs" scrollable>
        <TabList>
          <Tab v-for="tab in TABS" :key="tab.value" :value="tab.value">
            <i :class="tab.icon" /> {{ tab.label }}
          </Tab>
        </TabList>
        <TabPanels>
          <TabPanel value="overview"
            ><OverviewTab ref="overviewTabRef"
          /></TabPanel>
          <TabPanel value="categories"><CategoriesTab /></TabPanel>
          <TabPanel value="courts"><CourtsTab /></TabPanel>
          <TabPanel value="teams"><TeamsTab /></TabPanel>
          <TabPanel value="formats"><FormatsTab /></TabPanel>
          <TabPanel value="results"><ResultsTab /></TabPanel>
          <TabPanel value="standings"><StandingsTab /></TabPanel>
        </TabPanels>
      </Tabs>
    </template>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
