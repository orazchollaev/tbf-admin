<script setup lang="ts">
import { computed, ref } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Select from "primevue/select";
import Button from "primevue/button";
import Tag from "primevue/tag";
import { useNotify } from "@/shared/composables/useNotify";
import { useTournamentStore } from "../../store/tournament.store";
import { pickName } from "../../mappers";
import type { Category, Team } from "../../types";

const store = useTournamentStore();
const notify = useNotify();

const groupCategories = computed(() =>
  store.categories.filter(
    (c) => c.format === "group_stage" || c.format === "group_playoff",
  ),
);
const categoryOptions = computed(() =>
  groupCategories.value.map((c) => ({ value: c.id, label: pickName(c.name) })),
);

const categoryFilter = ref<number | null>(null);
const selectedCategory = computed<Category | null>(
  () =>
    groupCategories.value.find((c) => c.id === categoryFilter.value) ?? null,
);

const letters = computed(() =>
  selectedCategory.value ? store.groupLettersFor(selectedCategory.value) : [],
);
const groupOptions = computed(() => [
  { label: "Без группы", value: null },
  ...letters.value.map((l) => ({ label: `Группа ${l}`, value: l })),
]);

const categoryTeams = computed(() =>
  selectedCategory.value ? store.teamsFor(selectedCategory.value.id) : [],
);

async function onGroup(team: Team, value: string | null): Promise<void> {
  try {
    await store.assignTeamGroup(team, value);
  } catch {
    notify.error("Не удалось изменить группу.");
  }
}

async function onRandomize(): Promise<void> {
  if (!selectedCategory.value) return;
  try {
    await store.randomizeGroups(selectedCategory.value);
    notify.success("Команды распределены по группам.");
  } catch {
    notify.error("Не удалось распределить команды.");
  }
}
</script>

<template>
  <div class="tab">
    <div class="tab__toolbar tab__toolbar--wrap">
      <Select
        v-model="categoryFilter"
        :options="categoryOptions"
        option-label="label"
        option-value="value"
        placeholder="Категория с групповым форматом"
        class="tab__filter"
      />
      <div class="tab__spacer" />
      <Button
        v-if="selectedCategory"
        label="Случайное распределение"
        icon="pi pi-sync"
        severity="secondary"
        outlined
        :loading="store.saving"
        @click="onRandomize"
      />
    </div>

    <p v-if="!groupCategories.length" class="tab__empty">
      <i class="pi pi-objects-column" />
      Нет категорий с групповым форматом. Выберите формат «Группы + плей-офф»
      или «Групповой этап» в категории.
    </p>

    <template v-else-if="selectedCategory">
      <!-- Группы (сводка) -->
      <div class="groups">
        <div v-for="l in letters" :key="l" class="groups__col">
          <div class="groups__head">
            Группа {{ l }}
            <Tag
              :value="String(store.teamsInGroup(selectedCategory.id, l).length)"
            />
          </div>
          <div
            v-for="t in store.teamsInGroup(selectedCategory.id, l)"
            :key="t.id"
            class="groups__team"
          >
            {{ pickName(t.name) }}
          </div>
          <p
            v-if="!store.teamsInGroup(selectedCategory.id, l).length"
            class="groups__empty"
          >
            —
          </p>
        </div>
        <div class="groups__col groups__col--free">
          <div class="groups__head">
            Без группы
            <Tag
              severity="secondary"
              :value="
                String(store.teamsInGroup(selectedCategory.id, null).length)
              "
            />
          </div>
          <div
            v-for="t in store.teamsInGroup(selectedCategory.id, null)"
            :key="t.id"
            class="groups__team"
          >
            {{ pickName(t.name) }}
          </div>
        </div>
      </div>

      <!-- Ручное назначение -->
      <DataTable :value="categoryTeams" data-key="id" striped-rows>
        <template #empty>
          <div class="tab__empty">
            <i class="pi pi-users" />
            <p>В категории нет команд. Добавьте их во вкладке «Команды».</p>
          </div>
        </template>
        <Column header="Команда">
          <template #body="{ data }">{{ pickName(data.name) }}</template>
        </Column>
        <Column header="Группа" style="width: 220px">
          <template #body="{ data }">
            <Select
              :model-value="data.group ?? null"
              :options="groupOptions"
              option-label="label"
              option-value="value"
              placeholder="Без группы"
              @update:model-value="(v) => onGroup(data, v)"
            />
          </template>
        </Column>
      </DataTable>
    </template>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
