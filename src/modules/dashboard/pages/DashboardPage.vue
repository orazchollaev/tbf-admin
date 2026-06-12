<script setup lang="ts">
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import ProgressSpinner from "primevue/progressspinner";
import { useDashboardStore } from "../store/dashboard.store";
import StatCard from "../components/StatCard.vue";

const store = useDashboardStore();
const { stats, loading } = storeToRefs(store);

onMounted(() => {
  if (stats.value.length === 0) store.fetchStats();
});
</script>

<template>
  <section class="dashboard">
    <div v-if="loading" class="dashboard__loading">
      <ProgressSpinner style="width: 40px; height: 40px" />
      <span>Загрузка…</span>
    </div>

    <div v-else class="dashboard__grid">
      <StatCard v-for="stat in stats" :key="stat.key" :stat="stat" />
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/dashboard.scss";
</style>
