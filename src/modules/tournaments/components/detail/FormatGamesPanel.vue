<script setup lang="ts">
import { computed } from "vue";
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
import { pickName } from "../../mappers";
import { formatDateTime } from "../../utils/display";
import {
  STAGE_TYPE_OPTIONS,
  MATCH_STATUS_OPTIONS,
  type Match,
  type Category,
} from "../../types";

defineProps<{
  filteredMatches: Match[];
  selectedCatId: number | null;
  selectedCat: Category | null;
  courtFilter: number | null;
}>();
const emit = defineEmits<{ "update:courtFilter": [v: number | null] }>();

const store = useTournamentStore();
const notify = useNotify();

const courtOptions = computed(() =>
  store.courts.map((c) => ({ value: c.id, label: pickName(c.name) })),
);

function stageLabel(m: Match): string {
  if (m.stage_name) return m.stage_name;
  return (
    STAGE_TYPE_OPTIONS.find((s) => s.value === m.stage_type)?.label ??
    m.stage_type
  );
}
function statusMeta(v: string) {
  return MATCH_STATUS_OPTIONS.find((s) => s.value === v);
}

const { confirmDelete } = useConfirmDelete();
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

function onDeleteMatch(m: Match): void {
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
  <div class="fmt__schedule">
    <div class="fmt__sched-toolbar">
      <Select
        :model-value="courtFilter"
        :options="courtOptions"
        option-label="label"
        option-value="value"
        placeholder="Все площадки"
        show-clear
        class="fmt__sched-filter"
        @update:model-value="emit('update:courtFilter', $event)"
      />
      <div class="fmt__sched-spacer" />
      <Button
        label="Добавить матч"
        icon="pi pi-plus"
        size="small"
        @click="openCreate"
      />
    </div>

    <DataTable :value="filteredMatches" data-key="id" striped-rows>
      <template #empty>
        <div class="tab__empty">
          <i class="pi pi-calendar-times" />
          <p>
            Матчи не сгенерированы. Перейдите в «Настройка» и нажмите «Сохранить
            и сгенерировать».
          </p>
        </div>
      </template>

      <Column header="Стадия" style="width: 140px">
        <template #body="{ data }">
          <Tag :value="stageLabel(data)" severity="secondary" />
        </template>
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
      <Column header="Счёт" style="width: 90px">
        <template #body="{ data }">
          <span v-if="data.home_score != null" class="fmt__sched-score">
            {{ data.home_score }} : {{ data.away_score }}
          </span>
          <span v-else class="fmt__sched-tbd">—</span>
        </template>
      </Column>
      <Column header="Площадка" style="width: 120px">
        <template #body="{ data }">{{
          store.courtName(data.court_id)
        }}</template>
      </Column>
      <Column header="Дата" style="width: 140px">
        <template #body="{ data }">{{
          formatDateTime(data.datetime)
        }}</template>
      </Column>
      <Column header="Статус" style="width: 130px">
        <template #body="{ data }">
          <Tag
            :value="statusMeta(data.status)?.label"
            :severity="statusMeta(data.status)?.severity"
          />
        </template>
      </Column>
      <Column header="" style="width: 90px">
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
              @click="onDeleteMatch(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </div>

  <AppModal v-model:visible="showForm" :header="modalHeader" width="600px">
    <MatchForm
      v-if="showForm"
      :key="editing?.id ?? 'new'"
      ref="formRef"
      :match="editing"
      :default-category-id="selectedCatId"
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
        :loading="(formRef as any)?.submitting"
        @click="submitForm"
      />
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.fmt__schedule {
  flex: 1;
  overflow: auto;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.fmt__sched-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}
.fmt__sched-filter {
  width: 200px;
}
.fmt__sched-spacer {
  flex: 1;
}
.fmt__sched-score {
  font-weight: 600;
}
.fmt__sched-tbd {
  color: var(--p-text-muted-color, #6b7280);
}
.match-cell em {
  margin: 0 0.25rem;
  font-style: normal;
  color: var(--p-text-muted-color, #6b7280);
}
</style>
