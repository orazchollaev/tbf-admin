<script setup lang="ts">
import { computed } from "vue";
import Tag from "primevue/tag";
import { useTournamentStore } from "../../store/tournament.store";
import TournamentBracket from "../TournamentBracket.vue";
import StandingsTable from "./StandingsTable.vue";
import { pickName } from "../../mappers";
import { FORMAT_OPTIONS, type Category, type Match } from "../../types";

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

function scoreText(m: Match): string {
  if (m.status === "finished" && m.home_score != null)
    return `${m.home_score} : ${m.away_score}`;
  if (m.status === "forfeit") return "20 : 0";
  return "—";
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
          :key="`bracket-${c.id}`"
          :data="store.bracketFor(c.id)"
        />
        <div v-else class="standings__info-box">
          <i class="pi pi-info-circle" />
          <span>{{ bracketHint(c) }}</span>
        </div>
      </template>

      <!-- Классификационные (5/7 место) -->
      <div
        v-if="store.placementMatchesFor(c.id).length"
        class="standings__placement"
      >
        <h5 class="standings__group-title">
          <span class="standings__group-badge" style="background: #6b7280"
            >М</span
          >
          Классификационные матчи
        </h5>
        <div
          v-for="m in store.placementMatchesFor(c.id)"
          :key="m.id"
          class="standings__place-row"
        >
          <span class="standings__place-name">{{ m.stage_name }}</span>
          <div class="standings__place-score">
            <span class="standings__team-name">{{
              store.teamName(m.home_team_id)
            }}</span>
            <span
              class="standings__score-badge"
              :class="{ 'standings__score-badge--empty': scoreText(m) === '—' }"
              >{{ scoreText(m) }}</span
            >
            <span class="standings__team-name standings__team-name--away">{{
              store.teamName(m.away_team_id)
            }}</span>
          </div>
        </div>
      </div>

      <!-- Düz tablo (лига / круговой) -->
      <StandingsTable v-if="isPlainTable(c)" :rows="store.standingsFor(c.id)" />
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
