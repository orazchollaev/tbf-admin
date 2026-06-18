<script setup lang="ts">
/** Tek puan tablosu (sunum) — lig ve grup tablolarında tekrar kullanılır. */
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useTournamentStore } from "../../store/tournament.store";
import type { Standing } from "../../types";

defineProps<{ rows: Standing[] }>();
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
    <Column header="#" style="width: 48px">
      <template #body="{ index }">{{ index + 1 }}</template>
    </Column>
    <Column header="Команда">
      <template #body="{ data }">{{ store.teamName(data.team_id) }}</template>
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
    <Column header="Очки" style="width: 60px">
      <template #body="{ data }">
        <strong>{{ data.points }}</strong>
      </template>
    </Column>
  </DataTable>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
