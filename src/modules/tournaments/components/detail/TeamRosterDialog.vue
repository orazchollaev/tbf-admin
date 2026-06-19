<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import AppModal from "@/shared/components/AppModal.vue";
import { personsApi } from "@/modules/persons/api/persons.api";
import type { Person } from "@/modules/persons/types";
import { pickLocalized } from "@/shared/utils/localized";
import { useNotify } from "@/shared/composables/useNotify";
import { resolveFileUrl } from "@/shared/api";
import { useTournamentStore } from "../../store/tournament.store";
import type { Team } from "../../types";

const props = defineProps<{
  visible: boolean;
  team: Team;
  role: "player" | "coach";
}>();

const emit = defineEmits<{
  "update:visible": [value: boolean];
  saved: [];
}>();

const store = useTournamentStore();
const notify = useNotify();

const persons = ref<Person[]>([]);
const loading = ref(false);
const saving = ref(false);
const search = ref("");
const selectedIds = ref<Set<number>>(new Set());
const nameMap = ref<Map<number, string>>(new Map());

let searchTimer: ReturnType<typeof setTimeout> | null = null;

function fullName(p: Person): string {
  const surname = pickLocalized(p.surname_ru, p.surname_tm, p.surname_en);
  const name = pickLocalized(p.name_ru, p.name_tm, p.name_en);
  return `${surname} ${name}`.trim();
}

function clubName(p: Person): string {
  return pickLocalized(p.club_name_ru, p.club_name_tm, p.club_name_en) || "";
}

function avatarSrc(p: Person): string {
  return p.image_path ? resolveFileUrl(p.image_path) : "";
}

function clubLogoSrc(p: Person): string {
  return p.club_logo ? resolveFileUrl(p.club_logo) : "";
}

function initials(p: Person): string {
  const surname = pickLocalized(p.surname_ru, p.surname_tm, p.surname_en);
  const name = pickLocalized(p.name_ru, p.name_tm, p.name_en);
  return `${surname.charAt(0)}${name.charAt(0)}`.toUpperCase();
}

const header = computed(() =>
  props.role === "player" ? "Добавить игроков" : "Добавить тренеров",
);

const liveTeam = computed(
  () => store.teams.find((t) => t.id === props.team.id) ?? props.team,
);

const selectedCount = computed(() => selectedIds.value.size);

async function fetchPersons(searchVal: string): Promise<void> {
  loading.value = true;
  try {
    const res = await personsApi.getAll({
      limit: 20,
      page: 1,
      search: searchVal || undefined,
      sortByRole: props.role,
    });
    persons.value = res.data.data ?? [];
    for (const p of persons.value) {
      nameMap.value.set(p.id, fullName(p));
    }
  } catch {
    persons.value = [];
  } finally {
    loading.value = false;
  }
}

watch(search, (val) => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => fetchPersons(val), 300);
});

watch(
  () => props.visible,
  async (v) => {
    if (!v) return;
    search.value = "";
    nameMap.value = new Map();

    const roster =
      props.role === "player" ? liveTeam.value.players : liveTeam.value.coaches;
    for (const m of roster) {
      if (m.person_id != null) {
        nameMap.value.set(m.person_id, m.name);
      }
    }
    selectedIds.value = new Set(
      roster.map((m) => m.person_id).filter((id): id is number => id != null),
    );

    await fetchPersons("");
  },
  { immediate: true },
);

function toggle(id: number): void {
  if (selectedIds.value.has(id)) {
    selectedIds.value.delete(id);
  } else {
    selectedIds.value.add(id);
  }
  selectedIds.value = new Set(selectedIds.value);
}

async function onSave(): Promise<void> {
  saving.value = true;
  try {
    await store.updateTeamRoster(
      liveTeam.value,
      props.role,
      [...selectedIds.value],
      nameMap.value,
    );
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
    <div class="rd">
      <div class="rd__search-row">
        <div class="rd__search-wrap">
          <i class="pi pi-search rd__search-icon" />
          <InputText
            v-model="search"
            placeholder="Поиск по имени..."
            class="rd__search"
          />
        </div>
        <span v-if="selectedCount > 0" class="rd__badge">
          {{ selectedCount }} выбрано
        </span>
      </div>

      <div v-if="loading" class="rd__state">
        <i class="pi pi-spin pi-spinner rd__state-icon" />
        <span>Загрузка...</span>
      </div>

      <div v-else-if="persons.length === 0" class="rd__state">
        <i class="pi pi-users rd__state-icon" />
        <span>Персоны не найдены</span>
      </div>

      <ul v-else class="rd__list">
        <li
          v-for="p in persons"
          :key="p.id"
          class="rd__card"
          :class="{ 'rd__card--selected': selectedIds.has(p.id) }"
          @click="toggle(p.id)"
        >
          <!-- Avatar -->
          <div class="rd__avatar">
            <img
              v-if="avatarSrc(p)"
              :src="avatarSrc(p)"
              :alt="fullName(p)"
              class="rd__avatar-img"
            />
            <span v-else class="rd__avatar-initials">{{ initials(p) }}</span>
          </div>

          <!-- Info -->
          <div class="rd__info">
            <span class="rd__name">{{ fullName(p) }}</span>
            <div v-if="clubName(p)" class="rd__club">
              <img
                v-if="clubLogoSrc(p)"
                :src="clubLogoSrc(p)"
                class="rd__club-logo"
              />
              <span class="rd__club-name">{{ clubName(p) }}</span>
            </div>
          </div>

          <!-- Check indicator -->
          <div
            class="rd__check"
            :class="{ 'rd__check--on': selectedIds.has(p.id) }"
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
        label="Сохранить"
        icon="pi pi-check"
        :loading="saving"
        @click="onSave"
      />
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.rd {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__search-row {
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

  &__badge {
    flex-shrink: 0;
    background: var(--p-primary-color);
    color: var(--p-primary-contrast-color);
    font-size: 0.78rem;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 99px;
    white-space: nowrap;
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
