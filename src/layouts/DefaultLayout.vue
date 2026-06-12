<script setup lang="ts">
import { RouterLink, useRouter } from "vue-router";
import Button from "primevue/button";
import { useAuthStore } from "@/modules/auth";
import { useNotify } from "@/shared/composables/useNotify";

/**
 * Admin shell: sol menü (sidebar) + içerik alanı. Header yok — tüm gezinme
 * ve aksiyonlar (çıkış dahil) sidebar'da. Sayfalar <slot /> içine gelir.
 *
 * Menü öğeleri şimdilik statik. İleride modüllerden meta üzerinden
 * otomatik toplanabilir.
 */
const navItems = [
  { label: "Главная", icon: "pi pi-home", to: "/dashboard" },
  { label: "Клубы", icon: "pi pi-users", to: "/clubs" },
  { label: "Персоны", icon: "pi pi-id-card", to: "/persons" },
];

const router = useRouter();
const authStore = useAuthStore();
const notify = useNotify();

function onLogout(): void {
  authStore.logout();
  notify.info("Сессия завершена.");
  router.push({ name: "login" });
}
</script>

<template>
  <div class="layout">
    <aside class="layout__sidebar">
      <div class="layout__brand">
        <i class="pi pi-bolt" />
        <span>ФБТ Админ</span>
      </div>

      <nav class="layout__nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="layout__nav-item"
          active-class="layout__nav-item--active"
        >
          <i :class="item.icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="layout__footer">
        <Button
          class="layout__logout"
          icon="pi pi-sign-out"
          label="Выход"
          severity="secondary"
          text
          @click="onLogout"
        />
      </div>
    </aside>

    <main class="layout__content">
      <slot />
    </main>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.layout {
  display: flex;
  height: 100vh;

  &__sidebar {
    width: $sidebar-width;
    flex-shrink: 0;
    background: $color-surface;
    border-right: 1px solid $color-border;
    @include flex(flex-start, stretch);
    flex-direction: column;
  }

  &__brand {
    height: $header-height;
    @include flex(flex-start, center, $space-sm);
    padding: 0 $space-lg;
    font-weight: 700;
    font-size: 18px;
    color: $color-primary;
    border-bottom: 1px solid $color-border;
  }

  &__nav {
    flex: 1;
    overflow-y: auto;
    @include flex(flex-start, stretch, $space-xs);
    flex-direction: column;
    padding: $space-md $space-sm;
  }

  &__nav-item {
    @include flex(flex-start, center, $space-sm);
    padding: $space-sm $space-md;
    border-radius: $radius-sm;
    color: $color-text-muted;
    transition:
      background 0.15s,
      color 0.15s;

    &:hover {
      background: $color-bg;
      color: $color-text;
    }

    &--active {
      background: $color-primary;
      color: #fff;
    }
  }

  &__footer {
    padding: $space-sm;
    border-top: 1px solid $color-border;
  }

  &__logout {
    width: 100%;
    justify-content: flex-start;
  }

  &__content {
    flex: 1;
    overflow-y: auto;
    padding: $space-lg;
  }
}
</style>
