<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import Button from "primevue/button";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import TournamentBasicsForm from "../TournamentBasicsForm.vue";
import CategoryPodium from "./CategoryPodium.vue";
import { pickName, toTournamentForm, fromTournamentForm } from "../../mappers";
import { formatDateRange } from "../../utils/display";
import {
  GENDER_OPTIONS,
  FORMAT_OPTIONS,
  type TournamentFormModel,
} from "../../types";

const store = useTournamentStore();
const notify = useNotify();
const { validate } = useFormValidation();

const t = computed(() => store.tournament);
const s = computed(() => store.stats);

const hasPodium = computed(() =>
  store.sortedCategories.some((c) => store.podiumFor(c.id).length > 0),
);

const tiles = computed(() => [
  { label: "Категории", value: s.value.categories, icon: "pi pi-sitemap" },
  { label: "Команды", value: s.value.teams, icon: "pi pi-users" },
  { label: "Площадки", value: s.value.courts, icon: "pi pi-map-marker" },
  { label: "Всего матчей", value: s.value.matches, icon: "pi pi-calendar" },
  { label: "Сыграно", value: s.value.finished, icon: "pi pi-check-circle" },
  { label: "Осталось", value: s.value.remaining, icon: "pi pi-clock" },
]);

function genderLabel(v: string): string {
  return GENDER_OPTIONS.find((g) => g.value === v)?.label ?? v;
}
function formatLabel(v: string): string {
  return FORMAT_OPTIONS.find((f) => f.value === v)?.label ?? v;
}

// --- edit ---
const showEdit = ref(false);
const submitting = ref(false);
const model = reactive<TournamentFormModel>(
  toTournamentForm(t.value ?? ({} as never)),
);

function openEdit(): void {
  if (!t.value) return;
  Object.assign(model, toTournamentForm(t.value));
  showEdit.value = true;
}

async function onSave(): Promise<void> {
  if (!t.value) return;
  const valid = validate([
    rule.requiredLang(model.name, "Введите название хотя бы на одном языке."),
    rule.required(model.startDate, "Укажите дату начала."),
  ]);
  if (!valid) return;
  submitting.value = true;
  try {
    await store.saveTournament({ ...t.value, ...fromTournamentForm(model) });
    notify.success("Турнир обновлён.");
    showEdit.value = false;
  } catch {
    notify.error("Не удалось сохранить.");
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div v-if="t" class="ov">
    <div class="ov__head">
      <h3 class="ov__name">{{ pickName(t.name) }}</h3>
      <Button
        label="Редактировать"
        icon="pi pi-pencil"
        severity="secondary"
        outlined
        size="small"
        @click="openEdit"
      />
    </div>

    <p v-if="pickName(t.description) !== '—'" class="ov__desc">
      {{ pickName(t.description) }}
    </p>

    <div class="ov__tiles">
      <div v-for="tile in tiles" :key="tile.label" class="ov__tile">
        <i :class="tile.icon" />
        <div class="ov__tile-num">{{ tile.value }}</div>
        <div class="ov__tile-label">{{ tile.label }}</div>
      </div>
    </div>

    <div class="ov__info">
      <div><span>Сезон:</span> {{ t.season }}</div>
      <div>
        <span>Сроки:</span> {{ formatDateRange(t.start_date, t.end_date) }}
      </div>
      <div v-if="pickName(t.city) !== '—'">
        <span>Город:</span> {{ pickName(t.city) }}
      </div>
      <div v-if="pickName(t.gym) !== '—'">
        <span>Зал:</span> {{ pickName(t.gym) }}
      </div>
    </div>

    <div class="ov__cats">
      <h4>Категории</h4>
      <p v-if="!store.categories.length" class="ov__empty-line">
        Категории ещё не добавлены.
      </p>
      <div v-else class="ov__chips">
        <div v-for="c in store.sortedCategories" :key="c.id" class="ov__chip">
          <strong>{{ pickName(c.name) }}</strong>
          <Tag :value="genderLabel(c.gender)" severity="secondary" />
          <span class="ov__chip-meta">
            {{ formatLabel(c.format) }} · команд:
            {{ store.teamsFor(c.id).length }} · матчей:
            {{ store.matchesFor(c.id).length }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="hasPodium" class="ov__winners">
      <h4>Призёры</h4>
      <div
        v-for="c in store.sortedCategories"
        :key="c.id"
        class="ov__winners-cat"
      >
        <template v-if="store.podiumFor(c.id).length">
          <span class="ov__winners-cat-name">{{ pickName(c.name) }}</span>
          <CategoryPodium :category-id="c.id" />
        </template>
      </div>
    </div>

    <AppModal v-model:visible="showEdit" header="Редактировать турнир">
      <TournamentBasicsForm v-model="model" />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showEdit = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="submitting"
          @click="onSave"
        />
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
