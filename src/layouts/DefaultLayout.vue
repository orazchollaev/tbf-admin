<script setup lang="ts">
import AppSidebar from "./AppSidebar.vue";
</script>

<template>
  <div class="layout">
    <AppSidebar />

    <main class="layout__content">
      <slot />
    </main>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.layout {
  display: flex;
  height: 100vh;

  &__content {
    flex: 1;
    overflow-y: auto;
    padding: $space-lg;
  }
}
</style>
