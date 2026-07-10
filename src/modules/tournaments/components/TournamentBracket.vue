<script setup lang="ts">
import { computed } from "vue";
import type { BracketData } from "../utils/bracket";
import { computeBracketLayout } from "../utils/bracketLayout";
import BracketTree from "./bracket/BracketTree.vue";

const props = defineProps<{ data: BracketData }>();

const layout = computed(() => computeBracketLayout(props.data));
</script>

<template>
  <div class="t-bracket-wrap">
    <div class="t-bracket-header">
      <i class="pi pi-sitemap" />
      <span>Плей-офф сетка</span>
    </div>
    <div class="t-bracket">
      <BracketTree :layout="layout" :contestants="props.data.contestants" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
