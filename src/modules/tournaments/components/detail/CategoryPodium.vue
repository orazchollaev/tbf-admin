<script setup lang="ts">
import { computed } from "vue";
import { useTournamentStore } from "../../store/tournament.store";

const props = defineProps<{ categoryId: number }>();
const store = useTournamentStore();

const podium = computed(() => store.podiumFor(props.categoryId));

const SPOTS = [
  { rank: 1 as const, label: "1-е место", cls: "gold", icon: "pi pi-trophy" },
  {
    rank: 2 as const,
    label: "2-е место",
    cls: "silver",
    icon: "pi pi-star-fill",
  },
  { rank: 3 as const, label: "3-е место", cls: "bronze", icon: "pi pi-star" },
];

const visible = computed(() =>
  SPOTS.filter((s) => podium.value.some((p) => p.rank === s.rank)),
);

function teamFor(rank: 1 | 2 | 3): string {
  const entry = podium.value.find((p) => p.rank === rank);
  return store.teamName(entry?.teamId ?? null);
}
</script>

<template>
  <div v-if="visible.length" class="podium">
    <div
      v-for="spot in visible"
      :key="spot.rank"
      :class="`podium__place podium__place--${spot.cls}`"
    >
      <div class="podium__rank">
        <i :class="spot.icon" />
      </div>
      <div class="podium__body">
        <span class="podium__label">{{ spot.label }}</span>
        <span class="podium__team">{{ teamFor(spot.rank) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
