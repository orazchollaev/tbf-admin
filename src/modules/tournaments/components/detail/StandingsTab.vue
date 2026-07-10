<script setup lang="ts">
import { computed } from "vue";
import Tag from "primevue/tag";
import Message from "primevue/message";
import { useTournamentStore } from "../../store/tournament.store";
import TournamentBracket from "../TournamentBracket.vue";
import StandingsTable from "./StandingsTable.vue";
import FinalRankingTable from "./FinalRankingTable.vue";
import { pickName } from "../../mappers";
import { FORMAT_OPTIONS, type Category } from "../../types";

const store = useTournamentStore();
const cats = computed(() => store.sortedCategories);

function formatMeta(c: Category) {
  return FORMAT_OPTIONS.find((f) => f.value === c.format);
}
function isGroup(c: Category): boolean {
  return c.format === "group_stage" || c.format === "group_playoff";
}
function showsBracket(c: Category): boolean {
  return formatMeta(c)?.bracket ?? false;
}
function isPlainTable(c: Category): boolean {
  return !isGroup(c) && !showsBracket(c);
}

function bracketHint(c: Category): string {
  return c.format === "group_playoff"
    ? "Завершите групповой этап и нажмите «Сформировать плей-офф» во вкладке «Расписание»."
    : "Сетка ещё не сгенерирована — вкладка «Расписание».";
}
</script>

<template>
  <div class="tab standings">
    <p v-if="!cats.length" class="tab__empty">
      <i class="pi pi-list" />
      Сначала добавьте категории.
    </p>

    <section v-for="c in cats" :key="c.id" class="standings__block">
      <div class="standings__head">
        <h4>{{ pickName(c.name) }}</h4>
        <Tag :value="formatMeta(c)?.label" severity="secondary" />
      </div>

      <!-- Итоговая турнирная таблица (турнир завершён) -->
      <template v-if="store.isCategoryFinished(c.id)">
        <h5 class="standings__group-title">Итоговая таблица</h5>
        <FinalRankingTable
          style="margin-bottom: 24px"
          :rows="store.finalRankingFor(c.id)"
        />
      </template>

      <!-- Grup tabloları -->
      <template v-if="isGroup(c)">
        <div class="standings__groups">
          <div
            v-for="g in store.groupStandingsFor(c.id)"
            :key="g.name"
            class="standings__group"
          >
            <h5 class="standings__group-title">
              <span class="standings__group-badge">{{ g.name.charAt(0) }}</span>
              Группа {{ g.name }}
            </h5>
            <StandingsTable :rows="g.rows" />
          </div>
        </div>
      </template>

      <!-- Bracket (плей-офф / олимпийская система) -->
      <template v-if="showsBracket(c)">
        <TournamentBracket
          v-if="store.hasBracket(c.id)"
          :key="`bracket-${c.id}-${store
            .playoffMatchesFor(c.id)
            .map((m) => m.id)
            .join('-')}`"
          :data="store.bracketFor(c.id)"
        />
        <Message v-else severity="info" :closable="false">
          {{ bracketHint(c) }}
        </Message>
      </template>

      <!-- Düz tablo (лига / круговой) -->
      <StandingsTable v-if="isPlainTable(c)" :rows="store.standingsFor(c.id)" />
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
