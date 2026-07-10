<script setup lang="ts">
import type {
  BracketData,
  BracketMatch,
  BracketSide,
} from "../../utils/bracket";

const props = defineProps<{
  match: BracketMatch;
  contestants: BracketData["contestants"];
  width: number;
  /** Caption shown above the card, e.g. "3-е место" / "5-е место". */
  caption?: string;
}>();

function teamName(side: BracketSide): string {
  if (!side.contestantId) return "";
  return props.contestants[side.contestantId]?.players[0]?.title ?? "";
}

function isWinnerSide(side: BracketSide): boolean {
  return !!side.scores?.some((s) => s.isWinner);
}
</script>

<template>
  <div class="bm-card-wrap" :style="{ width: `${width}px` }">
    <p v-if="caption" class="bm-caption">{{ caption }}</p>
    <div class="bm-card">
      <div
        v-for="(side, i) in match.sides"
        :key="i"
        class="bm-side"
        :class="{ 'bm-side--winner': isWinnerSide(side) }"
      >
        <span class="bm-name">{{ teamName(side) || "TBD" }}</span>
        <span class="bm-scores">
          <span
            v-for="(score, si) in side.scores"
            :key="si"
            class="bm-score"
            :class="{ 'bm-score--win': score.isWinner }"
          >
            {{ score.mainScore }}
          </span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
