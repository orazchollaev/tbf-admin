<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Select from "primevue/select";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useTournamentStore } from "../../store/tournament.store";
import ScoreEntryDialog from "./ScoreEntryDialog.vue";
import { pickName } from "../../mappers";
import { formatDateTime, matchStageName } from "../../utils/display";
import { compareMatches } from "../../utils/sort";
import {
  MATCH_STATUS_OPTIONS,
  STAGE_TYPE_OPTIONS,
  type Forfeit,
  type Match,
} from "../../types";

const store = useTournamentStore();
const notify = useNotify();

const categoryFilter = ref<number | null>(null);
const categoryOptions = computed(() =>
  store.categories.map((c) => ({ value: c.id, label: pickName(c.name) })),
);

// Sadece iki takımı da belli maçlar (TBD bracket slotları sonuca hazır değil).
const rows = computed(() =>
  store.matches
    .filter(
      (m) =>
        m.home_team_id != null &&
        m.away_team_id != null &&
        (categoryFilter.value == null ||
          m.category_id === categoryFilter.value),
    )
    .sort(compareMatches),
);

function stageLabel(m: Match): string {
  if (m.stage_name) return matchStageName(m.stage_name);
  return (
    STAGE_TYPE_OPTIONS.find((s) => s.value === m.stage_type)?.label ??
    m.stage_type
  );
}
function statusMeta(v: string) {
  return MATCH_STATUS_OPTIONS.find((s) => s.value === v);
}
function scoreText(m: Match): string {
  if (m.status === "bye") return "Бай";
  if (m.status === "forfeit" && m.forfeit)
    return `${store.teamName(m.forfeit.winner_team_id)} (тех.)`;
  if (m.status === "finished" && m.home_score != null)
    return `${m.home_score} : ${m.away_score}`;
  return "—";
}

const showDialog = ref(false);
const submitting = ref(false);
const selected = ref<Match | null>(null);
const dialogRef = useTemplateRef<{ submit: () => void }>("dialogRef");

function open(m: Match): void {
  selected.value = m;
  showDialog.value = true;
}

async function handleSave(payload: {
  homeScore: number | null;
  awayScore: number | null;
  forfeit: Forfeit | null;
}): Promise<void> {
  if (!selected.value) return;
  submitting.value = true;
  try {
    await store.applyResult(selected.value, payload);
    notify.success("Результат сохранён.");
    showDialog.value = false;
  } catch {
    notify.error("Не удалось сохранить результат.");
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="tab">
    <div class="tab__toolbar tab__toolbar--wrap">
      <Select
        v-model="categoryFilter"
        :options="categoryOptions"
        option-label="label"
        option-value="value"
        placeholder="Все категории"
        show-clear
        class="tab__filter"
      />
    </div>

    <DataTable :value="rows" data-key="id" striped-rows>
      <template #empty>
        <div class="tab__empty">
          <i class="pi pi-flag" />
          <p>Нет матчей для ввода результатов.</p>
        </div>
      </template>

      <Column header="Категория" style="width: 130px">
        <template #body="{ data }">{{
          store.categoryName(data.category_id)
        }}</template>
      </Column>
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
      <Column header="Дата" style="width: 150px">
        <template #body="{ data }">{{
          formatDateTime(data.datetime)
        }}</template>
      </Column>
      <Column header="Счёт" style="width: 140px">
        <template #body="{ data }">
          <strong>{{ scoreText(data) }}</strong>
        </template>
      </Column>
      <Column header="Статус" style="width: 140px">
        <template #body="{ data }">
          <Tag
            :value="statusMeta(data.status)?.label"
            :severity="statusMeta(data.status)?.severity"
          />
        </template>
      </Column>
      <Column header="" style="width: 120px">
        <template #body="{ data }">
          <Button
            v-if="data.status !== 'bye'"
            :label="data.status === 'scheduled' ? 'Ввести' : 'Изменить'"
            icon="pi pi-pencil"
            severity="secondary"
            outlined
            size="small"
            @click="open(data)"
          />
        </template>
      </Column>
    </DataTable>

    <AppModal
      v-model:visible="showDialog"
      header="Результат матча"
      width="460px"
    >
      <ScoreEntryDialog
        v-if="showDialog && selected"
        ref="dialogRef"
        :match="selected"
        @save="handleSave"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showDialog = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="submitting"
          @click="dialogRef?.submit()"
        />
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
