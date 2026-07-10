<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import SelectButton from "primevue/selectbutton";
import { resolveFileUrl } from "@/shared/api";
import { pickLocalized } from "@/shared/utils/localized";
import { getAge } from "@/shared/utils/getAge";
import { useNotify } from "@/shared/composables/useNotify";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useNationalTeamStore } from "../store/national-team.store";
import PersonPickerDialog from "../components/PersonPickerDialog.vue";
import CategoryManagerDialog from "../components/CategoryManagerDialog.vue";
import {
  FORMAT_OPTIONS,
  GENDER_OPTIONS,
  type NationalCoach,
  type NationalFilters,
  type NationalPlayer,
} from "../types";

const store = useNationalTeamStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();
const route = useRoute();
const router = useRouter();

const categoryOptions = computed(() =>
  store.categories.map((c) => ({
    value: c.code,
    label: c.label_ru || c.label_tk || c.label_en || c.code,
  })),
);
const showCategoryManager = ref(false);

const validFormats = new Set(FORMAT_OPTIONS.map((o) => o.value));
const validGenders = new Set(GENDER_OPTIONS.map((o) => o.value));

function syncQueryToStore(): void {
  const q = route.query;
  const patch: Partial<NationalFilters> = {};
  const fmt = String(q.format ?? "");
  const typ = String(q.type ?? "");
  const gen = String(q.gender ?? "");
  if (validFormats.has(fmt as NationalFilters["format"]))
    patch.format = fmt as NationalFilters["format"];
  if (typ) patch.type = typ;
  if (validGenders.has(gen as NationalFilters["gender"]))
    patch.gender = gen as NationalFilters["gender"];
  if (Object.keys(patch).length) Object.assign(store.filters, patch);
}

async function updateFilter(patch: Partial<NationalFilters>): Promise<void> {
  await store.setFilters(patch);
  router.replace({
    query: {
      format: store.filters.format,
      type: store.filters.type,
      gender: store.filters.gender,
    },
  });
}

const showPicker = ref(false);
const pickerRole = ref<"player" | "coach">("player");
const pickerComposition = ref<"main" | "reserve">("main");

const mainPlayers = computed(() =>
  store.players.filter((p) => p.composition === "main"),
);
const reservePlayers = computed(() =>
  store.players.filter((p) => p.composition === "reserve"),
);
const maxPlayers = computed(() => (store.filters.format === "5x5" ? 12 : 4));

function fullName(p: NationalPlayer | NationalCoach): string {
  const surname = pickLocalized(p.surname_ru, p.surname_tm, p.surname_en);
  const name = pickLocalized(p.name_ru, p.name_tm, p.name_en);
  return `${surname} ${name}`.replace(/—/g, "").trim() || "—";
}

function clubName(p: NationalPlayer | NationalCoach): string {
  return pickLocalized(p.club_name_ru, p.club_name_tm, p.club_name_en);
}

function openPicker(
  role: "player" | "coach",
  composition: "main" | "reserve" = "main",
): void {
  pickerRole.value = role;
  pickerComposition.value = composition;
  showPicker.value = true;
}

async function onComposition(p: NationalPlayer, value: string): Promise<void> {
  if (value === p.composition) return;
  try {
    await store.updatePlayerComposition(p, value);
    notify.success("Состав обновлён.");
  } catch {
    notify.error("Не удалось изменить состав.");
  }
}

function onDeletePlayer(p: NationalPlayer): void {
  confirmDelete({
    header: "Удаление игрока",
    message: `Убрать «${fullName(p)}» из сборной?`,
    onAccept: async () => {
      try {
        await store.removePlayer(p.id);
        notify.success("Игрок убран из сборной.");
      } catch {
        notify.error("Не удалось убрать игрока.");
      }
    },
  });
}

function onDeleteCoach(c: NationalCoach): void {
  confirmDelete({
    header: "Удаление тренера",
    message: `Убрать «${fullName(c)}» из сборной?`,
    onAccept: async () => {
      try {
        await store.removeCoach(c.id);
        notify.success("Тренер убран из сборной.");
      } catch {
        notify.error("Не удалось убрать тренера.");
      }
    },
  });
}

const filtersValid = computed(
  () => store.filters.format && store.filters.type && store.filters.gender,
);

onMounted(() => {
  syncQueryToStore();
  store.loadAll();
  store.loadCategories();
  router.replace({
    query: {
      format: store.filters.format,
      type: store.filters.type,
      gender: store.filters.gender,
    },
  });
});
</script>

<template>
  <section class="nt">
    <header class="nt__header">
      <div class="nt__header-stripe"></div>
      <div class="nt__header-content">
        <span class="fi fi-tm nt__header-flag" />
        <div class="nt__header-text">
          <h2 class="nt__title">Сборная Туркменистана</h2>
          <p class="nt__subtitle">Milli Basketbol Topary</p>
        </div>
      </div>
    </header>

    <!-- Filtre çubuğu: format / type / gender kadroyu belirler -->
    <div class="nt__filters">
      <div class="nt__filter">
        <label>Формат</label>
        <SelectButton
          :model-value="store.filters.format"
          :options="FORMAT_OPTIONS"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          @update:model-value="updateFilter({ format: $event })"
        />
      </div>
      <div class="nt__filter">
        <label>Категория</label>
        <div class="nt__filter-row">
          <SelectButton
            :model-value="store.filters.type"
            :options="categoryOptions"
            option-label="label"
            option-value="value"
            :allow-empty="false"
            @update:model-value="updateFilter({ type: $event })"
          />
          <Button
            icon="pi pi-cog"
            severity="secondary"
            text
            rounded
            v-tooltip.top="'Категории'"
            aria-label="Управление категориями"
            @click="showCategoryManager = true"
          />
        </div>
      </div>
      <div class="nt__filter">
        <label>Пол</label>
        <SelectButton
          :model-value="store.filters.gender"
          :options="GENDER_OPTIONS"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          @update:model-value="updateFilter({ gender: $event })"
        />
      </div>
    </div>

    <Tabs value="main" class="nt__tabs">
      <TabList>
        <Tab value="main">
          <i class="pi pi-shield" /> Основной
          <span
            class="nt__count"
            :class="{ 'nt__count--full': mainPlayers.length >= maxPlayers }"
          >
            {{ mainPlayers.length }} / {{ maxPlayers }}
          </span>
        </Tab>
        <Tab value="reserve">
          <i class="pi pi-users" /> Запасной
          <span
            class="nt__count"
            :class="{ 'nt__count--full': reservePlayers.length >= maxPlayers }"
          >
            {{ reservePlayers.length }} / {{ maxPlayers }}
          </span>
        </Tab>
        <Tab value="coaches">
          <i class="pi pi-user" /> Тренеры
          <span class="nt__count">{{ store.coaches.length }}</span>
        </Tab>
      </TabList>

      <TabPanels>
        <!-- ============================================ ОСНОВНОЙ СОСТАВ -->
        <TabPanel value="main">
          <div class="nt__toolbar">
            <span v-if="mainPlayers.length >= maxPlayers" class="nt__limit-msg">
              <i class="pi pi-lock" /> Лимит {{ maxPlayers }} достигнут
            </span>
            <Button
              label="Добавить"
              icon="pi pi-plus"
              :disabled="!filtersValid || mainPlayers.length >= maxPlayers"
              @click="openPicker('player', 'main')"
            />
          </div>

          <DataTable
            :value="mainPlayers"
            :loading="store.loadingPlayers"
            data-key="id"
            striped-rows
          >
            <template #empty>
              <div class="nt__empty">
                <i class="pi pi-shield" />
                <p>Основной состав пуст.</p>
              </div>
            </template>

            <Column header="Фото" style="width: 64px">
              <template #body="{ data }">
                <img
                  v-if="data.image_path"
                  :src="resolveFileUrl(data.image_path)"
                  alt=""
                  class="nt__photo"
                />
                <div v-else class="nt__photo-ph"><i class="pi pi-user" /></div>
              </template>
            </Column>

            <Column header="Игрок">
              <template #body="{ data }">
                <span class="nt__name">{{ fullName(data) }}</span>
              </template>
            </Column>

            <Column header="Клуб" style="width: 200px">
              <template #body="{ data }">
                <div v-if="clubName(data) !== '—'" class="nt__club">
                  <img
                    v-if="data.club_logo"
                    :src="resolveFileUrl(data.club_logo)"
                    alt=""
                    class="nt__club-logo"
                  />
                  <span class="nt__club-name">{{ clubName(data) }}</span>
                </div>
                <span v-else class="nt__muted">—</span>
              </template>
            </Column>

            <Column header="Дата рождения" style="width: 160px">
              <template #body="{ data }">
                <span class="nt__muted">
                  {{ data.birthday || "—" }}
                  <template v-if="getAge(data.birthday)"
                    >({{ getAge(data.birthday) }})</template
                  >
                </span>
              </template>
            </Column>

            <Column header="FIBA" style="width: 80px">
              <template #body="{ data }">
                <a
                  v-if="data.fiba_link"
                  :href="data.fiba_link"
                  target="_blank"
                  rel="noopener"
                  class="nt__fiba"
                >
                  <i class="pi pi-external-link" />
                </a>
                <span v-else class="nt__muted">—</span>
              </template>
            </Column>

            <Column header="" style="width: 90px">
              <template #body="{ data }">
                <Button
                  v-tooltip.top="'В запасной'"
                  icon="pi pi-arrow-down"
                  severity="secondary"
                  text
                  rounded
                  :disabled="reservePlayers.length >= maxPlayers"
                  @click="onComposition(data, 'reserve')"
                />
                <Button
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  rounded
                  aria-label="Убрать"
                  @click="onDeletePlayer(data)"
                />
              </template>
            </Column>
          </DataTable>
        </TabPanel>

        <!-- ============================================ ЗАПАСНОЙ СОСТАВ -->
        <TabPanel value="reserve">
          <div class="nt__toolbar">
            <span
              v-if="reservePlayers.length >= maxPlayers"
              class="nt__limit-msg"
            >
              <i class="pi pi-lock" /> Лимит {{ maxPlayers }} достигнут
            </span>
            <Button
              label="Добавить"
              icon="pi pi-plus"
              :disabled="!filtersValid || reservePlayers.length >= maxPlayers"
              @click="openPicker('player', 'reserve')"
            />
          </div>

          <DataTable
            :value="reservePlayers"
            :loading="store.loadingPlayers"
            data-key="id"
            striped-rows
          >
            <template #empty>
              <div class="nt__empty">
                <i class="pi pi-users" />
                <p>Запасной состав пуст.</p>
              </div>
            </template>

            <Column header="Фото" style="width: 64px">
              <template #body="{ data }">
                <img
                  v-if="data.image_path"
                  :src="resolveFileUrl(data.image_path)"
                  alt=""
                  class="nt__photo"
                />
                <div v-else class="nt__photo-ph"><i class="pi pi-user" /></div>
              </template>
            </Column>

            <Column header="Игрок">
              <template #body="{ data }">
                <span class="nt__name">{{ fullName(data) }}</span>
              </template>
            </Column>

            <Column header="Клуб" style="width: 200px">
              <template #body="{ data }">
                <div v-if="clubName(data) !== '—'" class="nt__club">
                  <img
                    v-if="data.club_logo"
                    :src="resolveFileUrl(data.club_logo)"
                    alt=""
                    class="nt__club-logo"
                  />
                  <span class="nt__club-name">{{ clubName(data) }}</span>
                </div>
                <span v-else class="nt__muted">—</span>
              </template>
            </Column>

            <Column header="Дата рождения" style="width: 160px">
              <template #body="{ data }">
                <span class="nt__muted">
                  {{ data.birthday || "—" }}
                  <template v-if="getAge(data.birthday)"
                    >({{ getAge(data.birthday) }})</template
                  >
                </span>
              </template>
            </Column>

            <Column header="FIBA" style="width: 80px">
              <template #body="{ data }">
                <a
                  v-if="data.fiba_link"
                  :href="data.fiba_link"
                  target="_blank"
                  rel="noopener"
                  class="nt__fiba"
                >
                  <i class="pi pi-external-link" />
                </a>
                <span v-else class="nt__muted">—</span>
              </template>
            </Column>

            <Column header="" style="width: 90px">
              <template #body="{ data }">
                <Button
                  v-tooltip.top="'В основной'"
                  icon="pi pi-arrow-up"
                  severity="secondary"
                  text
                  rounded
                  :disabled="mainPlayers.length >= maxPlayers"
                  @click="onComposition(data, 'main')"
                />
                <Button
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  rounded
                  aria-label="Убрать"
                  @click="onDeletePlayer(data)"
                />
              </template>
            </Column>
          </DataTable>
        </TabPanel>

        <!-- ============================================ ТРЕНЕРЫ -->
        <TabPanel value="coaches">
          <div class="nt__toolbar">
            <Button
              label="Добавить тренеров"
              icon="pi pi-plus"
              :disabled="!filtersValid"
              @click="openPicker('coach')"
            />
          </div>

          <DataTable
            :value="store.coaches"
            :loading="store.loadingCoaches"
            data-key="id"
            striped-rows
          >
            <template #empty>
              <div class="nt__empty">
                <i class="pi pi-user" />
                <p>В этом составе пока нет тренеров.</p>
              </div>
            </template>

            <Column header="Фото" style="width: 64px">
              <template #body="{ data }">
                <img
                  v-if="data.image_path"
                  :src="resolveFileUrl(data.image_path)"
                  alt=""
                  class="nt__photo"
                />
                <div v-else class="nt__photo-ph"><i class="pi pi-user" /></div>
              </template>
            </Column>

            <Column header="Тренер">
              <template #body="{ data }">
                <span class="nt__name">{{ fullName(data) }}</span>
              </template>
            </Column>

            <Column header="Клуб" style="width: 200px">
              <template #body="{ data }">
                <div v-if="clubName(data) !== '—'" class="nt__club">
                  <img
                    v-if="data.club_logo"
                    :src="resolveFileUrl(data.club_logo)"
                    alt=""
                    class="nt__club-logo"
                  />
                  <span class="nt__club-name">{{ clubName(data) }}</span>
                </div>
                <span v-else class="nt__muted">—</span>
              </template>
            </Column>

            <Column header="Дата рождения" style="width: 160px">
              <template #body="{ data }">
                <span class="nt__muted">
                  {{ data.birthday || "—" }}
                  <template v-if="getAge(data.birthday)"
                    >({{ getAge(data.birthday) }})</template
                  >
                </span>
              </template>
            </Column>

            <Column header="FIBA" style="width: 80px">
              <template #body="{ data }">
                <a
                  v-if="data.fiba_link"
                  :href="data.fiba_link"
                  target="_blank"
                  rel="noopener"
                  class="nt__fiba"
                >
                  <i class="pi pi-external-link" />
                </a>
                <span v-else class="nt__muted">—</span>
              </template>
            </Column>

            <Column header="" style="width: 60px">
              <template #body="{ data }">
                <Button
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  rounded
                  aria-label="Убрать"
                  @click="onDeleteCoach(data)"
                />
              </template>
            </Column>
          </DataTable>
        </TabPanel>
      </TabPanels>
    </Tabs>

    <PersonPickerDialog
      v-model:visible="showPicker"
      :role="pickerRole"
      :default-composition="
        pickerRole === 'player' ? pickerComposition : undefined
      "
      @saved="store.loadAll"
    />

    <CategoryManagerDialog v-model:visible="showCategoryManager" />
  </section>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.nt {
  padding: $space-lg;
  display: flex;
  flex-direction: column;
  gap: $space-md;

  &__header {
    position: relative;
    background: linear-gradient(120deg, #006830 0%, #00843d 55%, #007035 100%);
    border-radius: $radius-md;
    overflow: hidden;
    padding: $space-xl $space-xl $space-xl calc(#{$space-xl} + 8px);
  }

  &__header-stripe {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 8px;
    background: $color-tm-red;
  }

  &__header-content {
    display: flex;
    align-items: center;
    gap: $space-lg;
  }

  &__header-flag {
    width: 80px;
    height: 54px;
    border-radius: $radius-sm;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
    flex-shrink: 0;
  }

  &__header-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__title {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    letter-spacing: 0.3px;
  }

  &__subtitle {
    margin: 0;
    font-size: 0.78rem;
    color: rgba(255, 255, 255, 0.6);
    text-transform: uppercase;
    letter-spacing: 2px;
  }

  &__filters {
    display: flex;
    flex-wrap: wrap;
    gap: $space-lg;
    padding: $space-md;
    background: $color-surface;
    border: 1px solid $color-border;
    border-radius: $radius-md;
  }

  &__filter {
    display: flex;
    flex-direction: column;
    gap: 6px;

    label {
      font-size: 0.78rem;
      font-weight: 600;
      color: $color-text-muted;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
  }

  &__filter-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  &__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    margin-left: 6px;
    border-radius: 99px;
    background: var(--p-content-hover-background);
    font-size: 0.72rem;
    font-weight: 700;

    &--full {
      background: $color-danger;
      color: #fff;
    }
  }

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: $space-md;
    padding: $space-sm 0;
  }

  &__limit-msg {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.82rem;
    color: $color-danger;
    font-weight: 500;
  }

  &__photo {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }

  &__photo-ph {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--p-content-hover-background);
    display: flex;
    align-items: center;
    justify-content: center;
    color: $color-text-muted;
  }

  &__name {
    font-weight: 600;
  }

  &__club {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__club-logo {
    width: 18px;
    height: 18px;
    object-fit: contain;
    flex-shrink: 0;
  }

  &__club-name {
    font-size: 0.85rem;
    color: $color-text-muted;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__muted {
    color: $color-text-muted;
    font-size: 0.88rem;
  }

  &__fiba {
    color: $color-primary;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 32px 0;
    color: $color-text-muted;

    i {
      font-size: 1.8rem;
    }

    p {
      margin: 0;
    }
  }
}
</style>
