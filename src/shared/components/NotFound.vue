<script setup lang="ts">
import { useRouter } from "vue-router";
import Button from "primevue/button";

const router = useRouter();
</script>

<template>
  <div class="not-found">
    <h1>404</h1>
    <p>Запрашиваемая страница не найдена.</p>
    <Button label="На главную" icon="pi pi-home" @click="router.push('/')" />
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.not-found {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $space-md;

  h1 {
    font-size: 64px;
    color: $color-primary;
  }

  p {
    color: $color-text-muted;
  }
}
</style>
