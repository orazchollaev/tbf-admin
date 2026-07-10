<script setup lang="ts">
import type { BracketData } from "../../utils/bracket";
import type { BracketLayout } from "../../utils/bracketLayout";
import BracketMatchCard from "./BracketMatchCard.vue";

defineProps<{
  layout: BracketLayout;
  contestants: BracketData["contestants"];
}>();

function caption(rank?: 3 | 5 | 7): string | undefined {
  if (rank === 3) return "3-е место";
  if (rank === 5) return "5-е место";
  if (rank === 7) return "7-е место";
  return undefined;
}

const PADDING_TOP = 22;
</script>

<template>
  <div
    class="bm-tree"
    :style="{
      width: `${layout.width}px`,
      height: `${layout.height + PADDING_TOP}px`,
      paddingTop: `${PADDING_TOP}px`,
    }"
  >
    <p
      v-for="col in layout.main.columns"
      :key="col.name + col.x"
      class="bm-column-title"
      :style="{ left: `${col.x}px`, width: `${layout.matchWidth}px` }"
    >
      {{ col.name }}
    </p>

    <template
      v-for="section in [layout.main, layout.placement].filter(Boolean)"
      :key="section === layout.main ? 'main' : 'placement'"
    >
      <div
        v-for="(c, i) in section!.connectors"
        :key="i"
        class="bm-connector"
        :style="
          c.y1 === c.y2
            ? {
                left: `${Math.min(c.x1, c.x2)}px`,
                top: `${c.y1}px`,
                width: `${Math.abs(c.x2 - c.x1)}px`,
                borderTopWidth: '2px',
                borderTopStyle: 'solid',
              }
            : {
                left: `${c.x1}px`,
                top: `${Math.min(c.y1, c.y2)}px`,
                height: `${Math.abs(c.y2 - c.y1)}px`,
                borderLeftWidth: '2px',
                borderLeftStyle: 'solid',
              }
        "
      />
    </template>

    <div
      v-for="node in layout.main.nodes"
      :key="`m-${node.match.roundIndex}-${node.match.order}`"
      :style="{ position: 'absolute', left: `${node.x}px`, top: `${node.y}px` }"
    >
      <BracketMatchCard
        :match="node.match"
        :contestants="contestants"
        :width="layout.matchWidth"
      />
    </div>

    <div
      v-if="layout.bronzeConnector"
      class="bm-connector"
      :style="{
        left: `${Math.min(layout.bronzeConnector.x1, layout.bronzeConnector.x2)}px`,
        top: `${layout.bronzeConnector.y1}px`,
        width: `${Math.abs(layout.bronzeConnector.x2 - layout.bronzeConnector.x1)}px`,
        borderTopWidth: '2px',
        borderTopStyle: 'solid',
      }"
    />

    <div
      v-if="layout.bronze"
      :style="{
        position: 'absolute',
        left: `${layout.bronze.x}px`,
        top: `${layout.bronze.y}px`,
      }"
    >
      <BracketMatchCard
        :match="layout.bronze.match"
        :contestants="contestants"
        :width="layout.matchWidth"
        :caption="caption(3)"
      />
    </div>

    <template v-if="layout.placement">
      <div
        v-for="node in layout.placement.nodes"
        :key="`p-${node.match.roundIndex}-${node.match.order}`"
        :style="{
          position: 'absolute',
          left: `${node.x}px`,
          top: `${node.y}px`,
        }"
      >
        <BracketMatchCard
          :match="node.match"
          :contestants="contestants"
          :width="layout.matchWidth"
          :caption="caption(node.match.placementRank)"
        />
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
