<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { resolveFileUrl } from "@/shared/api";
import { useNationalTeamStore } from "../store/national-team.store";
import { nationalTeamApi } from "../api/national-team.api";
import { COMPOSITION_OPTIONS, type PersonalDDL } from "../types";

const props = defineProps<{
  visible: boolean;
  role: "player" | "coach";
  defaultComposition?: string;
}>();

const emit = defineEmits<{
  "update:visible": [value: boolean];
  saved: [];
}>();

const store = useNationalTeamStore();
const notify = useNotify();

const people = ref<PersonalDDL[]>([]);
const loading = ref(false);
const saving = ref(false);
const search = ref("");
const selectedIds = ref<Set<number>>(new Set());
const composition = ref<string>("main");

let searchTimer: ReturnType<typeof setTimeout> | null = null;

const header = computed(() =>
  props.role === "player" ? "Добавить игроков" : "Добавить тренеров",
);
const selectedCount = computed(() => selectedIds.value.size);

function fullName(p: PersonalDDL): string {
  return `${p.surname} ${p.name}`.trim();
}
function initials(p: PersonalDDL): string {
  return `${p.surname.charAt(0)}${p.name.charAt(0)}`.toUpperCase();
}
function avatarSrc(p: PersonalDDL): string {
  return p.image_path ? resolveFileUrl(p.image_path) : "";
}
function clubLogoSrc(p: PersonalDDL): string {
  return p.club_logo ? resolveFileUrl(p.club_logo) : "";
}

async function fetchPeople(searchVal: string): Promise<void> {
  loading.value = true;
  try {
    const params = {
      ...store.filters,
      lang: "ru",
      search: searchVal || undefined,
      limit: 20,
      page: 1,
    };
    const { data } =
      props.role === "player"
        ? await nationalTeamApi.playersDropdown(params)
        : await nationalTeamApi.coachesDropdown(params);
    people.value = data ?? [];
  } catch {
    people.value = [];
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => fetchPeople(val), 300);
});

watch(
  () => props.visible,
  (v) => {
    if (!v) return;
    search.value = "";
    composition.value = props.defaultComposition ?? "main";
    selectedIds.value = new Set();
    fetchPeople("");
  },
  { immediate: true },
);

function toggle(id: number): void {
  if (selectedIds.value.has(id)) selectedIds.value.delete(id);
  else selectedIds.value.add(id);
  selectedIds.value = new Set(selectedIds.value);
}

async function onSave(): Promise<void> {
  if (selectedCount.value === 0) {
    emit("update:visible", false);
    return;
  }
  saving.value = true;
  try {
    const ids = [...selectedIds.value];
    if (props.role === "player") {
      await store.addPlayers(ids, composition.value);
    } else {
      await store.addCoaches(ids);
    }
    notify.success("Состав обновлён.");
    emit("saved");
    emit("update:visible", false);
  } catch {
    notify.error("Не удалось сохранить состав.");
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <AppModal
    :visible="visible"
    :header="header"
    width="560px"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="ntp">
      <div class="ntp__controls">
        <div class="ntp__search-wrap">
          <i class="pi pi-search ntp__search-icon" />
          <InputText
            v-model="search"
            placeholder="Поиск по имени..."
            class="ntp__search"
          />
        </div>
        <Select
          v-if="role === 'player' && !defaultComposition"
          v-model="composition"
          :options="COMPOSITION_OPTIONS"
          option-label="label"
          option-value="value"
          class="ntp__composition"
        />
      </div>

      <p class="ntp__hint">
        Будут добавлены в:
        <strong>{{ store.filters.format }}</strong> ·
        <strong>{{ store.filters.type }}</strong> ·
        <strong>{{ store.filters.gender === "male" ? "муж." : "жен." }}</strong>
      </p>

      <div v-if="loading" class="ntp__state">
        <i class="pi pi-spin pi-spinner ntp__state-icon" />
        <span>Загрузка...</span>
      </div>

      <div v-else-if="people.length === 0" class="ntp__state">
        <i class="pi pi-users ntp__state-icon" />
        <span>Нет доступных персон</span>
      </div>

      <ul v-else class="ntp__list">
        <li
          v-for="p in people"
          :key="p.id"
          class="ntp__card"
          :class="{ 'ntp__card--selected': selectedIds.has(p.id) }"
          @click="toggle(p.id)"
        >
          <div class="ntp__avatar">
            <img
              v-if="avatarSrc(p)"
              :src="avatarSrc(p)"
              :alt="fullName(p)"
              class="ntp__avatar-img"
            />
            <span v-else class="ntp__avatar-initials">{{ initials(p) }}</span>
          </div>
          <div class="ntp__info">
            <span class="ntp__name">{{ fullName(p) }}</span>
            <div v-if="p.club_name" class="ntp__club">
              <img
                v-if="clubLogoSrc(p)"
                :src="clubLogoSrc(p)"
                class="ntp__club-logo"
              />
              <span class="ntp__club-name">{{ p.club_name }}</span>
            </div>
            <span v-else-if="p.patronymic" class="ntp__patronymic">{{
              p.patronymic
            }}</span>
          </div>
          <div
            class="ntp__check"
            :class="{ 'ntp__check--on': selectedIds.has(p.id) }"
          >
            <i class="pi pi-check" />
          </div>
        </li>
      </ul>
    </div>

    <template #footer>
      <Button
        label="Отмена"
        severity="secondary"
        text
        @click="$emit('update:visible', false)"
      />
      <Button
        :label="selectedCount > 0 ? `Добавить (${selectedCount})` : 'Добавить'"
        icon="pi pi-check"
        :loading="saving"
        :disabled="selectedCount === 0"
        @click="onSave"
      />
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.ntp {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__controls {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__search-wrap {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
  }

  &__search-icon {
    position: absolute;
    left: 10px;
    color: var(--p-text-muted-color);
    font-size: 0.85rem;
    pointer-events: none;
    z-index: 1;
  }

  &__search {
    width: 100%;
    padding-left: 32px !important;
  }

  &__composition {
    width: 150px;
    flex-shrink: 0;
  }

  &__hint {
    margin: 0;
    font-size: 0.8rem;
    color: var(--p-text-muted-color);

    strong {
      color: var(--p-text-color);
    }
  }

  &__state {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 20px 0;
    color: var(--p-text-muted-color);
    font-size: 0.9rem;
  }

  &__state-icon {
    font-size: 1.1rem;
  }

  &__list {
    list-style: none;
    padding: 0;
    margin: 0;
    max-height: 400px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 8px;
    cursor: pointer;
    border: 1.5px solid transparent;
    transition:
      background 0.15s,
      border-color 0.15s;

    &:hover {
      background: var(--p-content-hover-background);
    }

    &--selected {
      background: color-mix(in srgb, var(--p-primary-color) 8%, transparent);
      border-color: color-mix(in srgb, var(--p-primary-color) 35%, transparent);

      &:hover {
        background: color-mix(in srgb, var(--p-primary-color) 12%, transparent);
      }
    }
  }

  &__avatar {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    overflow: hidden;
    background: var(--p-content-hover-background);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__avatar-initials {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--p-text-muted-color);
    letter-spacing: 0.5px;
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  &__name {
    font-size: 0.97rem;
    font-weight: 600;
    color: var(--p-text-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__club {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  &__club-logo {
    width: 14px;
    height: 14px;
    object-fit: contain;
    flex-shrink: 0;
    opacity: 0.7;
  }

  &__club-name {
    font-size: 0.78rem;
    color: var(--p-text-muted-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__patronymic {
    font-size: 0.78rem;
    color: var(--p-text-muted-color);
  }

  &__check {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1.5px solid var(--p-content-border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    transition:
      background 0.15s,
      border-color 0.15s;

    .pi {
      font-size: 0.65rem;
      color: transparent;
      transition: color 0.15s;
    }

    &--on {
      background: var(--p-primary-color);
      border-color: var(--p-primary-color);

      .pi {
        color: var(--p-primary-contrast-color);
      }
    }
  }
}
</style>
