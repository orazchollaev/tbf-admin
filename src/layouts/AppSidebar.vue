<script setup lang="ts">
import { ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import Button from "primevue/button";
import { useAuthStore } from "@/modules/auth";
import { useNotify } from "@/shared/composables/useNotify";

const STORAGE_KEY = "sidebar-collapsed";

const navItems = [
  { label: "Главная", icon: "pi pi-home", to: "/" },
  { label: "Турниры", icon: "pi pi-trophy", to: "/tournaments" },
  { label: "Клубы", icon: "pi pi-users", to: "/clubs" },
  { label: "Персоны", icon: "pi pi-id-card", to: "/persons" },
  { label: "Сборная", icon: "pi pi-flag", to: "/national-team" },
  { label: "Календарь", icon: "pi pi-calendar", to: "/calendar" },
  { label: "Новости", icon: "pi pi-megaphone", to: "/news" },
  { label: "О нас", icon: "pi pi-info-circle", to: "/about" },
  { label: "Медиа", icon: "pi pi-images", to: "/media" },
  { label: "Документы", icon: "pi pi-file", to: "/documents" },
  { label: "Партнёры", icon: "pi pi-briefcase", to: "/partners" },
  { label: "Контакты", icon: "pi pi-phone", to: "/contact" },
];

const collapsed = ref(localStorage.getItem(STORAGE_KEY) === "1");

function toggle(): void {
  collapsed.value = !collapsed.value;
  localStorage.setItem(STORAGE_KEY, collapsed.value ? "1" : "0");
}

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
  <aside class="sidebar" :class="{ 'sidebar--collapsed': collapsed }">
    <div class="sidebar__toggle">
      <Button
        :icon="
          collapsed ? 'pi pi-angle-double-right' : 'pi pi-angle-double-left'
        "
        rounded
        severity="secondary"
        :title="collapsed ? 'Развернуть' : 'Свернуть'"
        @click="toggle"
      />
    </div>

    <div class="sidebar__brand">
      <img class="sidebar__logo" src="/images/logo.webp" alt="ФБТ" />
      <span v-if="!collapsed">ФБТ Админ</span>
    </div>

    <nav class="sidebar__nav">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="sidebar__nav-item"
        active-class="sidebar__nav-item--active"
        :title="collapsed ? item.label : undefined"
      >
        <i :class="item.icon" />
        <span v-if="!collapsed">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__footer">
      <Button
        class="sidebar__action"
        icon="pi pi-sign-out"
        :label="collapsed ? undefined : 'Выход'"
        severity="secondary"
        text
        :title="collapsed ? 'Выход' : undefined"
        @click="onLogout"
      />
    </div>
  </aside>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.sidebar {
  position: relative;
  width: $sidebar-width;
  flex-shrink: 0;
  background: $color-surface;
  border-right: 1px solid $color-border;
  @include flex(flex-start, stretch);
  flex-direction: column;
  transition: width 0.2s ease;

  &--collapsed {
    width: $sidebar-width-collapsed;
  }

  &__toggle {
    position: absolute;
    top: 40px;
    right: -16px;
    z-index: 10;

    :deep(.p-button) {
      width: 32px;
      height: 32px;
      background: $color-surface;
      border: 1px solid $color-border;
      color: $color-text-muted;
      box-shadow: $shadow-card;

      &:hover {
        background: $color-bg;
        color: $color-text;
      }
    }
  }

  &__logo {
    height: 32px;
    width: auto;
    object-fit: contain;
  }

  &__brand {
    height: $header-height;
    @include flex(flex-start, center, $space-sm);
    padding: 0 $space-lg;
    font-weight: 700;
    font-size: 18px;
    color: $color-primary;
    border-bottom: 1px solid $color-border;
    white-space: nowrap;
    overflow: hidden;
  }

  &--collapsed &__brand {
    justify-content: center;
    padding: 0;
  }

  &__nav {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    @include flex(flex-start, stretch, $space-xs);
    flex-direction: column;
    padding: $space-md $space-sm;
  }

  &__nav-item {
    @include flex(flex-start, center, $space-sm);
    padding: $space-sm $space-md;
    border-radius: $radius-sm;
    color: $color-text-muted;
    white-space: nowrap;
    overflow: hidden;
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

    &--tm.sidebar__nav-item--active {
      background: $color-tm-green;
      border-left: 3px solid $color-tm-red;
      padding-left: calc(#{$space-md} - 3px);
      color: #fff;
    }
  }

  &__nav-flag {
    margin-left: auto;
    width: 20px;
    height: 14px;
    border-radius: 2px;
    flex-shrink: 0;
    opacity: 0.85;
  }

  &--collapsed &__nav-item {
    justify-content: center;
    padding: $space-sm;
  }

  &__footer {
    padding: $space-sm;
    border-top: 1px solid $color-border;
    @include flex(flex-start, stretch, $space-xs);
    flex-direction: column;
  }

  &__action {
    width: 100%;
    justify-content: flex-start;
  }

  &--collapsed &__action {
    justify-content: center;
  }
}
</style>
