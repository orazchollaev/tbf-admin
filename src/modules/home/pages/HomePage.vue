<script setup lang="ts">
const sections = [
  {
    icon: "pi pi-trophy",
    title: "Турниры",
    text: "Создание турниров, категорий, кортов, команд и матчей.",
  },
  {
    icon: "pi pi-users",
    title: "Клубы",
    text: "Управление клубами: логотип, названия, контакты.",
  },
  {
    icon: "pi pi-id-card",
    title: "Персоны",
    text: "Игроки, тренеры и судьи. Фильтр по роли и полу.",
  },
  {
    icon: "pi pi-flag",
    title: "Сборная",
    text: "Составы сборной Туркменистана по формату, категории и полу.",
  },
  {
    icon: "pi pi-megaphone",
    title: "Новости",
    text: "Публикация новостей с многоязычным текстом и фото.",
  },
  {
    icon: "pi pi-info-circle",
    title: "О нас",
    text: "Руководство федерации и достижения.",
  },
  {
    icon: "pi pi-images",
    title: "Медиа",
    text: "Фотогалереи и видео.",
  },
  {
    icon: "pi pi-phone",
    title: "Контакты",
    text: "Контактная информация, соцсети и карта.",
  },
];
</script>

<template>
  <section class="home">
    <div class="home__hero">
      <img class="home__logo" src="/images/logo.webp" alt="ФБТ" />
      <div>
        <h1 class="home__title">Админ-панель ФБТ</h1>
        <p class="home__subtitle">
          Панель управления контентом Федерации баскетбола Туркменистана.
          Выберите раздел в меню слева, чтобы начать работу.
        </p>
      </div>
    </div>

    <div class="home__grid">
      <div v-for="s in sections" :key="s.title" class="home__card">
        <div class="home__card-icon"><i :class="s.icon" /></div>
        <div class="home__card-body">
          <h3 class="home__card-title">{{ s.title }}</h3>
          <p class="home__card-text">{{ s.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.home {
  display: flex;
  flex-direction: column;
  gap: $space-xl;

  &__hero {
    @include flex(flex-start, center, $space-lg);
    background: $color-surface;
    border: 1px solid $color-border;
    border-radius: $radius-md;
    padding: $space-xl;
  }

  &__logo {
    height: 64px;
    width: auto;
    object-fit: contain;
    flex-shrink: 0;
  }

  &__title {
    margin: 0 0 6px;
    font-size: 24px;
    font-weight: 700;
    color: $color-text;
  }

  &__subtitle {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    color: $color-text-muted;
    max-width: 640px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: $space-md;
  }

  &__card {
    @include flex(flex-start, flex-start, $space-md);
    background: $color-surface;
    border: 1px solid $color-border;
    border-radius: $radius-md;
    padding: $space-lg;
  }

  &__card-icon {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: $radius-sm;
    background: rgba($color-primary, 0.1);
    @include flex(center, center);

    i {
      font-size: 20px;
      color: $color-primary;
    }
  }

  &__card-title {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 600;
    color: $color-text;
  }

  &__card-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: $color-text-muted;
  }
}
</style>
