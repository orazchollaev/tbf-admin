<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Tabs from "primevue/tabs";
import Tab from "primevue/tab";
import TabList from "primevue/tablist";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { pickLocalized } from "@/shared/utils/localized";
import { useAboutStore } from "../store/about.store";
import LeaderForm from "../components/LeaderForm.vue";
import AchievementForm from "../components/AchievementForm.vue";
import SectionForm from "../components/SectionForm.vue";
import AboutUsForm from "../components/AboutUsForm.vue";
import type {
  LeaderItem,
  AchievementItem,
  SectionItem,
  AboutUsItem,
} from "../types";

const store = useAboutStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

// Leaders CRUD
const {
  showForm: showLeaderForm,
  editing: editingLeader,
  formRef: leaderFormRef,
  modalHeader: leaderModalHeader,
  openCreate: openCreateLeader,
  openEdit: openEditLeader,
  submitForm: submitLeaderForm,
  onSaved: onLeaderSaved,
} = useCrudList<LeaderItem>({
  createLabel: "Добавить руководителя",
  editLabel: "Редактировать руководителя",
  reload: store.loadLeaders,
  onSearch: async () => {},
  refKey: "leaderForm",
});

// Achievements CRUD
const {
  showForm: showAchievementForm,
  editing: editingAchievement,
  formRef: achievementFormRef,
  modalHeader: achievementModalHeader,
  openCreate: openCreateAchievement,
  openEdit: openEditAchievement,
  submitForm: submitAchievementForm,
  onSaved: onAchievementSaved,
} = useCrudList<AchievementItem>({
  createLabel: "Добавить достижение",
  editLabel: "Редактировать достижение",
  reload: store.loadAchievements,
  onSearch: async () => {},
  refKey: "achievementForm",
});

// Sections CRUD
const {
  showForm: showSectionForm,
  editing: editingSection,
  formRef: sectionFormRef,
  modalHeader: sectionModalHeader,
  openCreate: openCreateSection,
  openEdit: openEditSection,
  submitForm: submitSectionForm,
  onSaved: onSectionSaved,
} = useCrudList<SectionItem>({
  createLabel: "Добавить раздел",
  editLabel: "Редактировать раздел",
  reload: store.loadSections,
  onSearch: async () => {},
  refKey: "sectionForm",
});

// Main items CRUD
const {
  showForm: showMainForm,
  editing: editingMain,
  formRef: mainFormRef,
  modalHeader: mainModalHeader,
  openCreate: openCreateMain,
  openEdit: openEditMain,
  submitForm: submitMainForm,
  onSaved: onMainSaved,
} = useCrudList<AboutUsItem>({
  createLabel: "Добавить запись",
  editLabel: "Редактировать запись",
  reload: store.loadMain,
  onSearch: async () => {},
  refKey: "mainForm",
});

// Advantages items CRUD
const {
  showForm: showAdvantagesForm,
  editing: editingAdvantage,
  formRef: advantagesFormRef,
  modalHeader: advantagesModalHeader,
  openCreate: openCreateAdvantage,
  openEdit: openEditAdvantage,
  submitForm: submitAdvantagesForm,
  onSaved: onAdvantagesSaved,
} = useCrudList<AboutUsItem>({
  createLabel: "Добавить преимущество",
  editLabel: "Редактировать преимущество",
  reload: store.loadAdvantages,
  onSearch: async () => {},
  refKey: "advantagesForm",
});

const route = useRoute();
const router = useRouter();

const activeTab = ref((route.query.tab as string) || "leaders");
const aboutUsTab = ref((route.query.sub as string) || "main");

watch(activeTab, (val) => {
  router.replace({ query: { ...route.query, tab: val, sub: undefined } });
});
watch(aboutUsTab, (val) => {
  router.replace({ query: { ...route.query, sub: val } });
});

const skeletonCards = [0, 1, 2, 3];

function onDeleteLeader(item: LeaderItem): void {
  confirmDelete({
    header: "Удаление руководителя",
    message: `Удалить «${pickLocalized(item.name_ru, item.name_tm, item.name_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeLeader(item.id);
        notify.success("Руководитель удалён.");
      } catch {
        notify.error("Не удалось удалить.");
      }
    },
  });
}

function onDeleteSection(item: SectionItem): void {
  confirmDelete({
    header: "Удаление раздела",
    message: `Удалить «${pickLocalized(item.name_ru, item.name_tm, item.name_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeSection(item.id);
        notify.success("Раздел удалён.");
      } catch {
        notify.error("Не удалось удалить.");
      }
    },
  });
}

function onDeleteAchievement(item: AchievementItem): void {
  confirmDelete({
    header: "Удаление достижения",
    message: `Удалить «${pickLocalized(item.title_ru, item.title_tm, item.title_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeAchievement(item.id);
        notify.success("Достижение удалено.");
      } catch {
        notify.error("Не удалось удалить.");
      }
    },
  });
}

function onDeleteMain(item: AboutUsItem): void {
  confirmDelete({
    header: "Удаление записи",
    message: `Удалить «${pickLocalized(item.title_ru, item.title_tm, item.title_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeMain(item.id);
        notify.success("Запись удалена.");
      } catch {
        notify.error("Не удалось удалить.");
      }
    },
  });
}

function onDeleteAdvantage(item: AboutUsItem): void {
  confirmDelete({
    header: "Удаление преимущества",
    message: `Удалить «${pickLocalized(item.title_ru, item.title_tm, item.title_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeAdvantage(item.id);
        notify.success("Преимущество удалено.");
      } catch {
        notify.error("Не удалось удалить.");
      }
    },
  });
}

onMounted(() => {
  store.loadLeaders();
  store.loadAchievements();
  store.loadSections();
  store.loadMain();
  store.loadAdvantages();
});
</script>

<template>
  <section class="about-page">
    <div class="about-page__header">
      <h2 class="about-page__title">О нас</h2>
      <div class="about-page__toolbar">
        <Button
          v-if="activeTab === 'leaders'"
          label="Добавить руководителя"
          icon="pi pi-plus"
          @click="openCreateLeader"
        />
        <Button
          v-else-if="activeTab === 'achievements'"
          label="Добавить достижение"
          icon="pi pi-plus"
          @click="openCreateAchievement"
        />
        <Button
          v-else-if="activeTab === 'sections'"
          label="Добавить раздел"
          icon="pi pi-plus"
          @click="openCreateSection"
        />
        <Button
          v-else-if="activeTab === 'about-us' && aboutUsTab === 'main'"
          label="Добавить запись"
          icon="pi pi-plus"
          @click="openCreateMain"
        />
        <Button
          v-else-if="activeTab === 'about-us' && aboutUsTab === 'advantages'"
          label="Добавить преимущество"
          icon="pi pi-plus"
          @click="openCreateAdvantage"
        />
      </div>
    </div>

    <Tabs v-model:value="activeTab">
      <TabList>
        <Tab value="leaders">
          <i class="pi pi-users" style="margin-right: 6px" /> Руководство
        </Tab>
        <Tab value="achievements">
          <i class="pi pi-trophy" style="margin-right: 6px" /> Достижения
        </Tab>
        <Tab value="sections">
          <i class="pi pi-list" style="margin-right: 6px" /> Разделы
        </Tab>
        <Tab value="about-us">
          <i class="pi pi-info-circle" style="margin-right: 6px" /> О нас
          (блоки)
        </Tab>
      </TabList>

      <TabPanels>
        <!-- Leaders -->
        <TabPanel value="leaders">
          <div class="about-page__grid">
            <template v-if="store.loadingLeaders && !store.loadedLeaders">
              <div v-for="n in skeletonCards" :key="n" class="leader-card">
                <Skeleton width="100%" height="240px" />
                <div class="leader-card__body">
                  <Skeleton width="70%" />
                  <Skeleton width="50%" />
                </div>
              </div>
            </template>

            <template v-else-if="store.leaders.length">
              <div
                v-for="item in store.leaders"
                :key="item.id"
                class="leader-card"
              >
                <img
                  v-if="item.photo_path"
                  :src="resolveFileUrl(item.photo_path)"
                  :alt="item.name_ru"
                  class="leader-card__img"
                />
                <div class="leader-card__body">
                  <div class="leader-card__name">
                    {{
                      pickLocalized(item.name_ru, item.name_tm, item.name_en)
                    }}
                  </div>
                  <div v-if="item.position" class="leader-card__position">
                    {{ item.position }}
                  </div>
                  <div v-if="item.section?.name_ru" class="leader-card__meta">
                    <i class="pi pi-list" />
                    {{ item.section.name_ru }}
                  </div>
                  <div
                    v-if="item.contacts?.email_address"
                    class="leader-card__meta"
                  >
                    <i class="pi pi-envelope" />
                    {{ item.contacts.email_address }}
                  </div>
                  <div
                    v-if="item.contacts?.phone_number"
                    class="leader-card__meta"
                  >
                    <i class="pi pi-phone" />
                    {{ item.contacts.phone_number }}
                  </div>
                  <div class="leader-card__achievement">
                    {{
                      pickLocalized(
                        item.achievement_ru,
                        item.achievement_tm,
                        item.achievement_en,
                      )
                    }}
                  </div>
                  <div class="leader-card__actions">
                    <Button
                      icon="pi pi-pencil"
                      severity="secondary"
                      text
                      rounded
                      size="small"
                      @click="openEditLeader(item)"
                    />
                    <Button
                      icon="pi pi-trash"
                      severity="danger"
                      text
                      rounded
                      size="small"
                      @click="onDeleteLeader(item)"
                    />
                  </div>
                </div>
              </div>
            </template>

            <div v-else class="about-page__empty">
              <i class="pi pi-users" />
              <p>Руководители не добавлены.</p>
              <Button
                label="Добавить руководителя"
                icon="pi pi-plus"
                size="small"
                @click="openCreateLeader"
              />
            </div>
          </div>
        </TabPanel>

        <!-- Achievements -->
        <TabPanel value="achievements">
          <div class="about-page__grid">
            <template
              v-if="store.loadingAchievements && !store.loadedAchievements"
            >
              <div v-for="n in skeletonCards" :key="n" class="achievement-card">
                <Skeleton shape="circle" size="64px" />
                <Skeleton width="40%" />
                <Skeleton width="70%" />
              </div>
            </template>

            <template v-else-if="store.achievements.length">
              <div
                v-for="item in store.achievements"
                :key="item.id"
                class="achievement-card"
              >
                <div class="achievement-card__actions">
                  <Button
                    icon="pi pi-pencil"
                    severity="secondary"
                    text
                    rounded
                    size="small"
                    @click="openEditAchievement(item)"
                  />
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    rounded
                    size="small"
                    @click="onDeleteAchievement(item)"
                  />
                </div>
                <div class="achievement-card__icon">
                  <img
                    v-if="item.image_path"
                    :src="resolveFileUrl(item.image_path)"
                    :alt="item.title_ru"
                  />
                  <i v-else class="pi pi-trophy" />
                </div>
                <div v-if="item.year" class="achievement-card__year">
                  {{ item.year }}
                </div>
                <div class="achievement-card__title">
                  {{
                    pickLocalized(item.title_ru, item.title_tm, item.title_en)
                  }}
                </div>
                <div class="achievement-card__desc">
                  {{
                    pickLocalized(
                      item.description_ru,
                      item.description_tm,
                      item.description_en,
                    )
                  }}
                </div>
              </div>
            </template>

            <div v-else class="about-page__empty">
              <i class="pi pi-trophy" />
              <p>Достижения не добавлены.</p>
              <Button
                label="Добавить достижение"
                icon="pi pi-plus"
                size="small"
                @click="openCreateAchievement"
              />
            </div>
          </div>
        </TabPanel>
        <!-- Sections -->
        <TabPanel value="sections">
          <div class="about-page__list">
            <template v-if="store.loadingSections && !store.loadedSections">
              <div v-for="n in skeletonCards" :key="n" class="section-row">
                <Skeleton width="60%" />
              </div>
            </template>

            <template v-else-if="store.sections.length">
              <div
                v-for="(item, index) in store.sections"
                :key="item.id"
                class="section-row"
              >
                <span class="section-row__name">
                  {{ pickLocalized(item.name_ru, item.name_tm, item.name_en) }}
                </span>
                <div class="section-row__actions">
                  <Button
                    icon="pi pi-arrow-up"
                    severity="secondary"
                    text
                    rounded
                    size="small"
                    :disabled="index === 0"
                    @click="store.moveSectionUp(item.id)"
                  />
                  <Button
                    icon="pi pi-arrow-down"
                    severity="secondary"
                    text
                    rounded
                    size="small"
                    :disabled="index === store.sections.length - 1"
                    @click="store.moveSectionDown(item.id)"
                  />
                  <Button
                    icon="pi pi-pencil"
                    severity="secondary"
                    text
                    rounded
                    size="small"
                    @click="openEditSection(item)"
                  />
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    rounded
                    size="small"
                    @click="onDeleteSection(item)"
                  />
                </div>
              </div>
            </template>

            <div v-else class="about-page__empty">
              <i class="pi pi-list" />
              <p>Разделы не добавлены.</p>
              <Button
                label="Добавить раздел"
                icon="pi pi-plus"
                size="small"
                @click="openCreateSection"
              />
            </div>
          </div>
        </TabPanel>

        <!-- About Us -->
        <TabPanel value="about-us">
          <Tabs v-model:value="aboutUsTab">
            <TabList>
              <Tab value="main">Основное</Tab>
              <Tab value="advantages">Преимущества</Tab>
            </TabList>
            <TabPanels>
              <!-- Main -->
              <TabPanel value="main">
                <div class="about-page__grid">
                  <template v-if="store.loadingMain && !store.loadedMain">
                    <div
                      v-for="n in skeletonCards"
                      :key="n"
                      class="achievement-card"
                    >
                      <Skeleton width="100%" height="160px" />
                      <Skeleton width="60%" />
                    </div>
                  </template>
                  <template v-else-if="store.mainItems.length">
                    <div
                      v-for="item in store.mainItems"
                      :key="item.id"
                      class="achievement-card"
                    >
                      <div class="achievement-card__actions">
                        <Button
                          icon="pi pi-pencil"
                          severity="secondary"
                          text
                          rounded
                          size="small"
                          @click="openEditMain(item)"
                        />
                        <Button
                          icon="pi pi-trash"
                          severity="danger"
                          text
                          rounded
                          size="small"
                          @click="onDeleteMain(item)"
                        />
                      </div>
                      <div class="achievement-card__icon">
                        <img
                          v-if="item.image_path"
                          :src="resolveFileUrl(item.image_path)"
                          :alt="item.title_ru"
                        />
                        <i v-else class="pi pi-image" />
                      </div>
                      <div class="achievement-card__title">
                        {{
                          pickLocalized(
                            item.title_ru,
                            item.title_tm,
                            item.title_en,
                          )
                        }}
                      </div>
                      <div class="achievement-card__desc">
                        {{
                          pickLocalized(
                            item.description_ru,
                            item.description_tm,
                            item.description_en,
                          )
                        }}
                      </div>
                    </div>
                  </template>
                  <div v-else class="about-page__empty">
                    <i class="pi pi-image" />
                    <p>Записи не добавлены.</p>
                    <Button
                      label="Добавить запись"
                      icon="pi pi-plus"
                      size="small"
                      @click="openCreateMain"
                    />
                  </div>
                </div>
              </TabPanel>

              <!-- Advantages -->
              <TabPanel value="advantages">
                <div class="about-page__grid">
                  <template
                    v-if="store.loadingAdvantages && !store.loadedAdvantages"
                  >
                    <div
                      v-for="n in skeletonCards"
                      :key="n"
                      class="achievement-card"
                    >
                      <Skeleton width="100%" height="160px" />
                      <Skeleton width="60%" />
                    </div>
                  </template>
                  <template v-else-if="store.advantagesItems.length">
                    <div
                      v-for="item in store.advantagesItems"
                      :key="item.id"
                      class="achievement-card"
                    >
                      <div class="achievement-card__actions">
                        <Button
                          icon="pi pi-pencil"
                          severity="secondary"
                          text
                          rounded
                          size="small"
                          @click="openEditAdvantage(item)"
                        />
                        <Button
                          icon="pi pi-trash"
                          severity="danger"
                          text
                          rounded
                          size="small"
                          @click="onDeleteAdvantage(item)"
                        />
                      </div>
                      <div class="achievement-card__icon">
                        <img
                          v-if="item.image_path"
                          :src="resolveFileUrl(item.image_path)"
                          :alt="item.title_ru"
                        />
                        <i v-else class="pi pi-star" />
                      </div>
                      <div class="achievement-card__title">
                        {{
                          pickLocalized(
                            item.title_ru,
                            item.title_tm,
                            item.title_en,
                          )
                        }}
                      </div>
                      <div class="achievement-card__desc">
                        {{
                          pickLocalized(
                            item.description_ru,
                            item.description_tm,
                            item.description_en,
                          )
                        }}
                      </div>
                    </div>
                  </template>
                  <div v-else class="about-page__empty">
                    <i class="pi pi-star" />
                    <p>Преимущества не добавлены.</p>
                    <Button
                      label="Добавить преимущество"
                      icon="pi pi-plus"
                      size="small"
                      @click="openCreateAdvantage"
                    />
                  </div>
                </div>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </TabPanel>
      </TabPanels>
    </Tabs>

    <!-- Main items Modal -->
    <AppModal
      v-model:visible="showMainForm"
      :header="mainModalHeader"
      width="660"
    >
      <AboutUsForm
        v-if="showMainForm"
        :key="editingMain?.id ?? 'new-main'"
        ref="mainForm"
        :item="editingMain"
        type="main"
        @saved="onMainSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showMainForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="mainFormRef?.submitting"
          @click="submitMainForm"
        />
      </template>
    </AppModal>

    <!-- Advantages Modal -->
    <AppModal
      v-model:visible="showAdvantagesForm"
      :header="advantagesModalHeader"
      width="660"
    >
      <AboutUsForm
        v-if="showAdvantagesForm"
        :key="editingAdvantage?.id ?? 'new-advantage'"
        ref="advantagesForm"
        :item="editingAdvantage"
        type="advantages"
        @saved="onAdvantagesSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showAdvantagesForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="advantagesFormRef?.submitting"
          @click="submitAdvantagesForm"
        />
      </template>
    </AppModal>

    <!-- Section Modal -->
    <AppModal
      v-model:visible="showSectionForm"
      :header="sectionModalHeader"
      width="560"
    >
      <SectionForm
        v-if="showSectionForm"
        :key="editingSection?.id ?? 'new-section'"
        ref="sectionForm"
        :section="editingSection"
        @saved="onSectionSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showSectionForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="sectionFormRef?.submitting"
          @click="submitSectionForm"
        />
      </template>
    </AppModal>

    <!-- Leader Modal -->
    <AppModal
      v-model:visible="showLeaderForm"
      :header="leaderModalHeader"
      width="760"
    >
      <LeaderForm
        v-if="showLeaderForm"
        :key="editingLeader?.id ?? 'new-leader'"
        ref="leaderForm"
        :leader="editingLeader"
        @saved="onLeaderSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showLeaderForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="leaderFormRef?.submitting"
          @click="submitLeaderForm"
        />
      </template>
    </AppModal>

    <!-- Achievement Modal -->
    <AppModal
      v-model:visible="showAchievementForm"
      :header="achievementModalHeader"
      width="760px"
    >
      <AchievementForm
        v-if="showAchievementForm"
        :key="editingAchievement?.id ?? 'new-achievement'"
        ref="achievementForm"
        :achievement="editingAchievement"
        @saved="onAchievementSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showAchievementForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="achievementFormRef?.submitting"
          @click="submitAchievementForm"
        />
      </template>
    </AppModal>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/about.scss";
</style>
