<script setup lang="ts">
import type { Stat } from "../types";

defineProps<{ stat: Stat }>();
</script>

<template>
  <div class="stat-card">
    <div class="stat-card__icon">
      <i :class="stat.icon" />
    </div>
    <div class="stat-card__body">
      <span class="stat-card__value">{{
        stat.value.toLocaleString("ru-RU")
      }}</span>
      <span class="stat-card__label">{{ stat.label }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.stat-card {
  @include card;
  @include flex(flex-start, center, $space-md);
  padding: $space-lg;

  &__icon {
    @include flex-center;
    width: 48px;
    height: 48px;
    border-radius: $radius-md;
    background: rgba($color-primary, 0.12);
    color: $color-primary;
    font-size: 22px;
  }

  &__body {
    display: flex;
    flex-direction: column;
  }

  &__value {
    font-size: 22px;
    font-weight: 700;
  }

  &__label {
    color: $color-text-muted;
    font-size: 13px;
  }
}
</style>
