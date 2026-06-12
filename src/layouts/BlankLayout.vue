<script setup lang="ts">
/**
 * Chrome'suz layout — login, 404 gibi tam ekran sayfalar için.
 */
</script>

<template>
  <div class="blank-layout">
    <slot />
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.blank-layout {
  min-height: 100vh;
  background: $color-bg;
}
</style>
