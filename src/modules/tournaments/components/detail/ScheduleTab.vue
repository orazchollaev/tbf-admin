<script setup lang="ts">
import { computed, ref, watch } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Select from "primevue/select";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useTournamentStore } from "../../store/tournament.store";
import MatchForm from "./MatchForm.vue";
import FormatSelect from "../FormatSelect.vue";
import { pickName } from "../../mappers";
import { formatDateTime, matchStageName } from "../../utils/display";
import { compareMatches } from "../../utils/sort";
import {
  STAGE_TYPE_OPTIONS,
  MATCH_STATUS_OPTIONS,
  type Category,
  type FormatChoice,
  type Match,
} from "../../types";

const store = useTournamentStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const categoryFilter = ref<number | null>(null);
const courtFilter = ref<number | null>(null);
const stageFilter = ref<string | null>(null);

const categoryOptions = computed(() =>
  store.categories.map((c) => ({ value: c.id, label: pickName(c.name) })),
);
const courtOptions = computed(() =>
  store.courts.map((c) => ({ value: c.id, label: pickName(c.name) })),
);

const selectedCategory = computed(
  () => store.categories.find((c) => c.id === categoryFilter.value) ?? null,
);

// Seçili kategorinin formatı — panelde düzenlenir, üretimde kategoriye yazılır.
const fmt = ref<FormatChoice>({ format: "league", formatConfig: {} });
watch(
  selectedCategory,
  (cat) => {
    if (cat) {
      fmt.value = {
        format: cat.format,
        formatConfig: { ...cat.format_config },
      };
    }
  },
  { immediate: true },
);

const isGroupPlayoff = computed(() => fmt.value.format === "group_playoff");
const canSeedPlayoff = computed(
  () =>
    selectedCategory.value != null &&
    store.groupsComplete(selectedCategory.value.id),
);

const filtered = computed(() =>
  store.matches
    .filter(
      (m) =>
        (categoryFilter.value == null ||
          m.category_id === categoryFilter.value) &&
        (courtFilter.value == null || m.court_id === courtFilter.value) &&
        (stageFilter.value == null || m.stage_type === stageFilter.value),
    )
    .sort(compareMatches),
);

function stageLabel(m: Match): string {
  const base =
    STAGE_TYPE_OPTIONS.find((s) => s.value === m.stage_type)?.label ??
    m.stage_type;
  if (!m.stage_name) return base;
  const label = matchStageName(m.stage_name);
  // Yerleştirme etiketi zaten tam cümle ("Матч за 5-е место") — önek tekrarlama.
  return /место/.test(label) ? label : `${base} ${m.stage_name}`;
}
function statusMeta(v: string) {
  return MATCH_STATUS_OPTIONS.find((s) => s.value === v);
}

async function persistFormat(cat: Category): Promise<Category> {
  const updated: Category = {
    ...cat,
    format: fmt.value.format,
    format_config: { ...fmt.value.formatConfig },
  };
  await store.updateCategory(updated);
  return updated;
}

function onGenerate(): void {
  const cat = selectedCategory.value;
  if (!cat) return;
  confirmDelete({
    header: "Генерация расписания",
    message: `Сформировать расписание для «${pickName(cat.name)}»? Существующие матчи категории будут заменены.`,
    onAccept: async () => {
      const updated = await persistFormat(cat);
      const res = await store.generateFixtures(updated);
      if (res.ok) notify.success(`Создано матчей: ${res.count}.`);
      else if (res.reason === "not_enough_teams")
        notify.warn("Недостаточно команд в категории.");
      else
        notify.info(
          "Формат не поддерживает автогенерацию — добавьте матчи вручную.",
        );
    },
  });
}

function onSeedPlayoff(): void {
  const cat = selectedCategory.value;
  if (!cat) return;
  confirmDelete({
    header: "Формирование плей-офф",
    message: `Сформировать плей-офф по итогам групп для «${pickName(cat.name)}»?`,
    onAccept: async () => {
      const updated = await persistFormat(cat);
      const res = await store.seedPlayoff(updated);
      if (res.ok) notify.success(`Плей-офф сформирован (${res.count} матчей).`);
      else if (res.reason === "groups_incomplete")
        notify.warn("Сначала завершите групповой этап.");
      else notify.info("Не удалось сформировать плей-офф.");
    },
  });
}

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
} = useCrudList<Match>({
  createLabel: "Добавить матч",
  editLabel: "Редактировать матч",
  reload: () => {},
  onSearch: () => {},
});

function onDelete(m: Match): void {
  confirmDelete({
    header: "Удаление матча",
    message: "Удалить матч?",
    onAccept: async () => {
      try {
        await store.removeMatch(m);
        notify.success("Матч удалён.");
      } catch {
        notify.error("Не удалось удалить матч.");
      }
    },
  });
}
</script>

<template>
  <div class="tab">
    <!-- Üst: kategori seç + format paneli -->
    <div class="schedule__setup">
      <div class="tournament-form__field schedule__cat">
        <label>Категория</label>
        <Select
          v-model="categoryFilter"
          :options="categoryOptions"
          option-label="label"
          option-value="value"
          placeholder="Выберите категорию"
          show-clear
        />
      </div>

      <div v-if="selectedCategory" class="schedule__format">
        <FormatSelect v-model="fmt" />
        <div class="schedule__gen">
          <Button
            label="Сгенерировать расписание"
            icon="pi pi-bolt"
            :loading="store.saving"
            @click="onGenerate"
          />
          <Button
            v-if="isGroupPlayoff"
            label="Сформировать плей-офф"
            icon="pi pi-sitemap"
            severity="secondary"
            outlined
            :disabled="!canSeedPlayoff"
            :loading="store.saving"
            @click="onSeedPlayoff"
          />
        </div>
        <small
          v-if="isGroupPlayoff && !canSeedPlayoff"
          class="tournament-form__hint"
        >
          Плей-офф станет доступен после завершения всех групповых матчей.
        </small>
      </div>
    </div>

    <!-- Maç listesi + filtreler -->
    <div class="tab__toolbar tab__toolbar--wrap">
      <Select
        v-model="courtFilter"
        :options="courtOptions"
        option-label="label"
        option-value="value"
        placeholder="Все площадки"
        show-clear
        class="tab__filter"
      />
      <Select
        v-model="stageFilter"
        :options="STAGE_TYPE_OPTIONS"
        option-label="label"
        option-value="value"
        placeholder="Все стадии"
        show-clear
        class="tab__filter"
      />
      <div class="tab__spacer" />
      <Button label="Добавить матч" icon="pi pi-plus" @click="openCreate" />
    </div>

    <DataTable :value="filtered" data-key="id" striped-rows>
      <template #empty>
        <div class="tab__empty">
          <i class="pi pi-calendar" />
          <p>Матчи не запланированы.</p>
        </div>
      </template>

      <Column header="Категория" style="width: 130px">
        <template #body="{ data }">{{
          store.categoryName(data.category_id)
        }}</template>
      </Column>
      <Column header="Стадия" style="width: 150px">
        <template #body="{ data }">{{ stageLabel(data) }}</template>
      </Column>
      <Column header="Матч">
        <template #body="{ data }">
          <span class="match-cell">
            {{ store.teamName(data.home_team_id) }}
            <em>—</em>
            {{ store.teamName(data.away_team_id) }}
          </span>
        </template>
      </Column>
      <Column header="Площадка" style="width: 120px">
        <template #body="{ data }">{{
          store.courtName(data.court_id)
        }}</template>
      </Column>
      <Column header="Дата" style="width: 150px">
        <template #body="{ data }">{{
          formatDateTime(data.datetime)
        }}</template>
      </Column>
      <Column header="Статус" style="width: 140px">
        <template #body="{ data }">
          <Tag
            :value="statusMeta(data.status)?.label"
            :severity="statusMeta(data.status)?.severity"
          />
        </template>
      </Column>
      <Column header="" style="width: 100px">
        <template #body="{ data }">
          <div class="tab__actions">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              @click="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

    <AppModal v-model:visible="showForm" :header="modalHeader" width="600px">
      <MatchForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :match="editing"
        :default-category-id="categoryFilter"
        @saved="onSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="formRef?.submitting"
          @click="submitForm"
        />
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
