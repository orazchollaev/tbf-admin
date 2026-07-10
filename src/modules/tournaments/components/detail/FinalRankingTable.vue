<script setup lang="ts">
/** Turnuva/kategori bittiğinde nihai (1..N) sıralama tablosu (sunum). */
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useTournamentStore } from "../../store/tournament.store";
import type { FinalRankingRow } from "../../utils/finalRanking";

defineProps<{ rows: FinalRankingRow[] }>();
const store = useTournamentStore();
</script>

<template>
  <DataTable
    :value="rows"
    data-key="team_id"
    striped-rows
    class="standings__table"
  >
    <template #empty>
      <span class="tab__muted">
        <i class="pi pi-minus-circle" style="margin-right: 6px" />
        Нет данных.
      </span>
    </template>
    <Column field="rank" header="#" style="width: 48px" />
    <Column header="Команда">
      <template #body="{ data }">{{ store.teamName(data.team_id) }}</template>
    </Column>
    <Column
      header="Стадия"
      v-tooltip.top="'Как выбыла из турнира'"
      style="width: 140px"
    >
      <template #body="{ data }">{{ data.tier_label }}</template>
    </Column>
    <Column
      field="played"
      header="И"
      v-tooltip.top="'Сыграно'"
      style="width: 52px"
    />
    <Column
      field="won"
      header="В"
      v-tooltip.top="'Выиграно'"
      style="width: 52px"
    />
    <Column
      field="lost"
      header="П"
      v-tooltip.top="'Проиграно'"
      style="width: 52px"
    />
    <Column header="Разн" v-tooltip.top="'Разница мячей'" style="width: 64px">
      <template #body="{ data }">
        {{ data.diff > 0 ? "+" + data.diff : data.diff }}
      </template>
    </Column>
    <Column header="Win %" v-tooltip.top="'Процент побед'" style="width: 72px">
      <template #body="{ data }">
        {{ Math.round(data.win_pct * 100) }}%
      </template>
    </Column>
  </DataTable>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
