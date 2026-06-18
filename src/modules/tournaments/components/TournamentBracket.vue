<script setup lang="ts">
/**
 * bracketry sarmalayıcısı — saf DOM kütüphanesini Vue yaşam döngüsüne bağlar.
 * Veri (BracketData) utils/bracket'ten gelir; bu bileşen sadece render eder.
 */
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { createBracket } from "bracketry";
import type { BracketData } from "../utils/bracket";

const props = defineProps<{ data: BracketData }>();
const el = ref<HTMLElement>();
let instance: {
  replaceData: (d: unknown) => void;
  uninstall: () => void;
} | null = null;

const options = {
  navButtonsPosition: "overTitles",
  rootBgColor: "transparent",
  wrapperBorderColor: "transparent",
  matchTextColor: "#1f2937",
  matchFontSize: "13px",
  matchMaxWidth: 220,
  matchMinVerticalGap: 10,
  connectionLinesColor: "#e5e7eb",
  connectionLinesWidth: 2,
  highlightedConnectionLinesColor: "#00a755",
  matchStatusBgColor: "#00a755",
  liveMatchBgColor: "#f0fdf4",
  liveMatchBorderColor: "#00a755",
  hoveredMatchBorderColor: "#00a755",
  roundTitleColor: "#6b7280",
  roundTitlesFontSize: "11px",
  getMatchTopHTML: (match: { isBronzeMatch?: boolean }) =>
    match.isBronzeMatch
      ? '<span style="font-size:12px;font-weight:600;letter-spacing:.04em">3-е место</span>'
      : "",
};

function render(): void {
  if (!el.value) return;
  if (instance) {
    instance.replaceData(props.data);
    return;
  }
  instance = createBracket(
    props.data as never,
    el.value,
    options as never,
  ) as never;
}

onMounted(render);
watch(() => props.data, render, { deep: true });
onBeforeUnmount(() => {
  instance?.uninstall();
  instance = null;
});
</script>

<template>
  <div class="t-bracket-wrap">
    <div class="t-bracket-header">
      <i class="pi pi-sitemap" />
      <span>Плей-офф сетка</span>
    </div>
    <div ref="el" class="t-bracket" />
  </div>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
