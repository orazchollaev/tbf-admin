<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Select from "primevue/select";
import Tag from "primevue/tag";
import SelectButton from "primevue/selectbutton";
import { resolveFileUrl } from "@/shared/api";
import { pickLocalized } from "@/shared/utils/localized";
import { getAge } from "@/shared/utils/getAge";
import { useNotify } from "@/shared/composables/useNotify";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useNationalTeamStore } from "../store/national-team.store";
import PersonPickerDialog from "../components/PersonPickerDialog.vue";
import {
  COMPOSITION_OPTIONS,
  FORMAT_OPTIONS,
  GENDER_OPTIONS,
  TYPE_OPTIONS,
  type NationalCoach,
  type NationalPlayer,
} from "../types";

const store = useNationalTeamStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const showPicker = ref(false);
const pickerRole = ref<"player" | "coach">("player");

function fullName(p: NationalPlayer | NationalCoach): string {
  const surname = pickLocalized(p.surname_ru, p.surname_tm, p.surname_en);
  const name = pickLocalized(p.name_ru, p.name_tm, p.name_en);
  return `${surname} ${name}`.replace(/—/g, "").trim() || "—";
}

function compositionMeta(v: string) {
  return COMPOSITION_OPTIONS.find((c) => c.value === v);
}

function clubName(p: NationalPlayer | NationalCoach): string {
  return pickLocalized(p.club_name_ru, p.club_name_tm, p.club_name_en);
}

function openPicker(role: "player" | "coach"): void {
  pickerRole.value = role;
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
  store.loadAll();
});
</script>

<template>
  <section class="nt">
    <header class="nt__header">
      <div class="nt__title-row">
        <i class="pi pi-flag-fill nt__flag" />
        <h2 class="nt__title">Сборная Туркменистана</h2>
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
          @update:model-value="store.setFilters({ format: $event })"
        />
      </div>
      <div class="nt__filter">
        <label>Категория</label>
        <SelectButton
          :model-value="store.filters.type"
          :options="TYPE_OPTIONS"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          @update:model-value="store.setFilters({ type: $event })"
        />
      </div>
      <div class="nt__filter">
        <label>Пол</label>
        <SelectButton
          :model-value="store.filters.gender"
          :options="GENDER_OPTIONS"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          @update:model-value="store.setFilters({ gender: $event })"
        />
      </div>
    </div>

    <Tabs value="players" class="nt__tabs">
      <TabList>
        <Tab value="players">
          <i class="pi pi-users" /> Игроки
          <span class="nt__count">{{ store.players.length }}</span>
        </Tab>
        <Tab value="coaches">
          <i class="pi pi-user" /> Тренеры
          <span class="nt__count">{{ store.coaches.length }}</span>
        </Tab>
      </TabList>

      <TabPanels>
        <!-- ============================================ ИГРОКИ -->
        <TabPanel value="players">
          <div class="nt__toolbar">
            <Button
              label="Добавить игроков"
              icon="pi pi-plus"
              :disabled="!filtersValid"
              @click="openPicker('player')"
            />
          </div>

          <DataTable
            :value="store.players"
            :loading="store.loadingPlayers"
            data-key="id"
            striped-rows
          >
            <template #empty>
              <div class="nt__empty">
                <i class="pi pi-users" />
                <p>В этом составе пока нет игроков.</p>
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

            <Column header="Состав" style="width: 170px">
              <template #body="{ data }">
                <Select
                  :model-value="data.composition"
                  :options="COMPOSITION_OPTIONS"
                  option-label="label"
                  option-value="value"
                  size="small"
                  @update:model-value="onComposition(data, $event)"
                >
                  <template #value="{ value }">
                    <Tag
                      :value="compositionMeta(value)?.label ?? value"
                      :severity="compositionMeta(value)?.severity"
                    />
                  </template>
                </Select>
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
      @saved="store.loadAll"
    />
  </section>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.nt {
  padding: $space-lg;
  display: flex;
  flex-direction: column;
  gap: $space-md;

  &__title-row {
    display: flex;
    align-items: center;
    gap: $space-sm;
  }

  &__flag {
    color: $color-primary;
    font-size: 1.3rem;
  }

  &__title {
    margin: 0;
    font-size: 1.4rem;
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
  }

  &__toolbar {
    display: flex;
    justify-content: flex-end;
    padding: $space-sm 0;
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
