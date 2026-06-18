<script setup lang="ts">
import { ref, computed, watch, provide } from "vue";
import Select from "primevue/select";
import Button from "primevue/button";
import Tag from "primevue/tag";
import { useConfirm } from "primevue/useconfirm";
import { useNotify } from "@/shared/composables/useNotify";
import { useTournamentStore } from "../../store/tournament.store";
import { pickName } from "../../mappers";
import { FORMAT_CTX_KEY, useFormatCtx } from "./useFormatCtx";
import FormatSetupPanel from "./FormatSetupPanel.vue";
import FormatGamesPanel from "./FormatGamesPanel.vue";
import type { Category, Match } from "../../types";

const store = useTournamentStore();
const notify = useNotify();
const confirm = useConfirm();

/* ── Mode ── */
type Mode = "setup" | "games";
const mode = ref<Mode>("setup");

/* ── Category ── */
const selectedCatId = ref<number | null>(null);
const categoryOptions = computed(() =>
  store.sortedCategories.map((c) => ({ label: pickName(c.name), value: c.id })),
);
const selectedCat = computed<Category | null>(
  () =>
    store.sortedCategories.find((c) => c.id === selectedCatId.value) ?? null,
);
watch(
  () => store.sortedCategories,
  (cats) => {
    if (cats.length && !selectedCatId.value) selectedCatId.value = cats[0].id;
  },
  { immediate: true },
);

/* ── Format context (shared with sub-panels via provide) ── */
const ctx = useFormatCtx(selectedCat);
provide(FORMAT_CTX_KEY, ctx);
const {
  deriveFormat,
  buildConfig,
  teamCount,
  allSeeded,
  hasPool,
  hasKO,
  pools,
  legs,
  qualifiers,
  totalGames,
  totalHours,
  totalPoolGames,
  totalKOGames,
} = ctx;

/* ── Games filters ── */
type RoundFilter = "pool" | "knockout" | "all";
const roundFilter = ref<RoundFilter>("all");
const courtFilter = ref<number | null>(null);

const roundOptions = [
  { label: "Все раунды", value: "all" },
  { label: "Групповой этап", value: "pool" },
  { label: "Плей-офф", value: "knockout" },
];

const allMatches = computed(() =>
  selectedCat.value ? store.matchesFor(selectedCat.value.id) : [],
);
const filteredMatches = computed<Match[]>(() => {
  let ms = allMatches.value;
  if (roundFilter.value === "pool")
    ms = ms.filter((m) => m.stage_type === "group");
  if (roundFilter.value === "knockout")
    ms = ms.filter((m) => m.stage_type !== "group");
  if (courtFilter.value != null)
    ms = ms.filter((m) => m.court_id === courtFilter.value);
  return ms;
});

const hasPlayedMatches = computed(() =>
  allMatches.value.some(
    (m) => m.status === "finished" || m.status === "forfeit",
  ),
);
const groupsReady = computed(() =>
  selectedCat.value ? store.groupsComplete(selectedCat.value.id) : false,
);
const playoffExists = computed(() =>
  allMatches.value.some((m) => m.stage_type !== "group"),
);

/* ── Save / Generate / Seed ── */
const saving = ref(false);
const generating = ref(false);
const seedingPlayoff = ref(false);
const resetting = ref(false);

async function save(): Promise<void> {
  if (!selectedCat.value) return;
  saving.value = true;
  try {
    await store.updateCategory({
      ...selectedCat.value,
      format: deriveFormat(),
      format_config: buildConfig(),
    });
    notify.success("Формат сохранён.");
  } catch {
    notify.error("Не удалось сохранить формат.");
  } finally {
    saving.value = false;
  }
}

async function doSaveAndGenerate(): Promise<void> {
  if (!selectedCat.value) return;
  generating.value = true;
  try {
    const updatedCat = {
      ...selectedCat.value,
      format: deriveFormat(),
      format_config: buildConfig(),
    };
    await store.updateCategory(updatedCat);
    const result = await store.generateFixtures(updatedCat);
    if (!result.ok) {
      const msg =
        result.reason === "not_enough_teams"
          ? "Недостаточно команд в категории."
          : result.reason === "groups_incomplete"
            ? "Сначала завершите групповой этап."
            : "Автогенерация для этого формата недоступна.";
      notify.error(msg);
      return;
    }
    let total = result.count ?? 0;
    if (updatedCat.format === "group_playoff") {
      const koResult = await store.generateKOStructure(updatedCat);
      if (koResult.ok) total += koResult.count ?? 0;
    }
    notify.success(`Сгенерировано ${total} матчей.`);
    mode.value = "games";
  } catch {
    notify.error("Ошибка генерации расписания.");
  } finally {
    generating.value = false;
  }
}

function saveAndGenerate(): void {
  if (!selectedCat.value) return;
  if (allMatches.value.length > 0) {
    confirm.require({
      header: "Подтверждение",
      message: `Это действие удалит ${allMatches.value.length} существующих матчей. Продолжить?`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Да, продолжить",
      rejectLabel: "Отмена",
      acceptProps: { severity: "danger" },
      accept: () => doSaveAndGenerate(),
    });
    return;
  }
  doSaveAndGenerate();
}

function resetCategory(): void {
  if (!selectedCat.value) return;
  const matchCount = allMatches.value.length;
  confirm.require({
    header: "Сбросить формат и матчи",
    message: `Будут удалены ${matchCount > 0 ? matchCount + " матч(ей) и " : ""}настройки формата категории. Команды и категория сохранятся. Продолжить?`,
    icon: "pi pi-exclamation-triangle",
    acceptLabel: "Да, сбросить",
    rejectLabel: "Отмена",
    acceptProps: { severity: "danger" },
    accept: async () => {
      if (!selectedCat.value) return;
      resetting.value = true;
      try {
        await store.resetCategoryFixtures(selectedCat.value);
        notify.success("Формат и матчи сброшены.");
        mode.value = "setup";
      } catch {
        notify.error("Не удалось сбросить.");
      } finally {
        resetting.value = false;
      }
    },
  });
}

async function doSeedPlayoff(): Promise<void> {
  if (!selectedCat.value) return;
  seedingPlayoff.value = true;
  try {
    const result = await store.seedPlayoff(selectedCat.value);
    if (!result.ok) {
      notify.error(
        result.reason === "groups_incomplete"
          ? "Не все групповые матчи завершены."
          : "Ошибка посева плей-офф.",
      );
      return;
    }
    notify.success(`Плей-офф сгенерирован: ${result.count} матчей.`);
    mode.value = "games";
  } catch {
    notify.error("Ошибка генерации плей-офф.");
  } finally {
    seedingPlayoff.value = false;
  }
}
</script>

<template>
  <div class="fmt">
    <!-- ══ TOP BAR ══ -->
    <div class="fmt__topbar">
      <div class="fmt__mode-btns">
        <button
          class="fmt__mode-btn"
          :class="{ 'fmt__mode-btn--active': mode === 'setup' }"
          @click="mode = 'setup'"
        >
          <i class="pi pi-cog" /> Настройка
        </button>
        <button
          class="fmt__mode-btn"
          :class="{ 'fmt__mode-btn--active': mode === 'games' }"
          @click="mode = 'games'"
        >
          <i class="pi pi-calendar" /> Игры
        </button>
      </div>

      <div class="fmt__topbar-right">
        <template v-if="mode === 'setup' && selectedCat">
          <div v-if="hasPlayedMatches" class="fmt__locked-badge">
            <i class="pi pi-lock" /> Формат заблокирован — матчи уже сыграны
          </div>
          <Button
            label="Сбросить"
            icon="pi pi-trash"
            size="small"
            severity="danger"
            outlined
            :loading="resetting"
            @click="resetCategory"
          />
          <Button
            label="Сохранить"
            icon="pi pi-save"
            size="small"
            severity="secondary"
            :loading="saving"
            :disabled="hasPlayedMatches"
            @click="save"
          />
          <Button
            label="Сохранить и сгенерировать"
            icon="pi pi-bolt"
            size="small"
            :loading="generating"
            :disabled="teamCount === 0 || hasPlayedMatches"
            @click="saveAndGenerate"
          />
          <Button
            v-if="hasKO && hasPool && groupsReady && !playoffExists"
            label="Посеять плей-офф"
            icon="pi pi-sitemap"
            size="small"
            severity="success"
            :loading="seedingPlayoff"
            @click="doSeedPlayoff"
          />
        </template>
      </div>
    </div>

    <!-- ══ BODY ══ -->
    <div class="fmt__body">
      <!-- LEFT PANEL -->
      <aside class="fmt__left">
        <Select
          v-model="selectedCatId"
          :options="categoryOptions"
          option-label="label"
          option-value="value"
          placeholder="Категория"
          class="fmt__cat-sel"
        />

        <Select
          v-if="mode === 'games'"
          v-model="roundFilter"
          :options="roundOptions"
          option-label="label"
          option-value="value"
          class="fmt__cat-sel"
        />

        <template v-if="mode === 'setup' && selectedCat">
          <div class="fmt__info-card">
            <div class="fmt__info-label">Количество команд</div>
            <div class="fmt__info-val">{{ teamCount }}</div>
          </div>
          <div
            class="fmt__seed-badge"
            :class="{ 'fmt__seed-badge--ok': allSeeded }"
          >
            <i
              :class="allSeeded ? 'pi pi-check-circle' : 'pi pi-info-circle'"
            />
            <span v-if="allSeeded">Все команды распределены</span>
            <span v-else>Команды ещё не распределены по группам</span>
          </div>
        </template>

        <template v-if="mode === 'games'">
          <div v-if="!filteredMatches.length" class="fmt__no-games">
            <i class="pi pi-calendar-times" />
            <p>Матчи не сгенерированы.</p>
          </div>
          <div v-else class="fmt__game-list">
            <div
              v-for="(match, idx) in filteredMatches"
              :key="match.id"
              class="fmt__game-card"
            >
              <div class="fmt__game-title">
                Игра {{ idx + 1 }}
                <Tag
                  :value="match.stage_type === 'group' ? 'Группа' : 'Плей-офф'"
                  severity="secondary"
                  class="fmt__game-tag"
                />
              </div>
              <div class="fmt__game-teams">
                {{ store.teamName(match.home_team_id) }}
                <span class="fmt__game-vs">vs</span>
                {{ store.teamName(match.away_team_id) }}
              </div>
              <div v-if="match.stage_name" class="fmt__game-stage">
                {{ match.stage_name }}
              </div>
            </div>
          </div>
        </template>
      </aside>

      <!-- CENTER: Setup or Games -->
      <FormatSetupPanel
        v-if="mode === 'setup' && selectedCat"
        :has-played-matches="hasPlayedMatches"
      />
      <div v-else-if="mode === 'setup'" class="fmt__empty">
        <i class="pi pi-sliders-h" />
        <p>Выберите категорию</p>
      </div>
      <FormatGamesPanel
        v-if="mode === 'games'"
        :filtered-matches="filteredMatches"
        :selected-cat-id="selectedCatId"
        :selected-cat="selectedCat"
        v-model:court-filter="courtFilter"
      />

      <!-- RIGHT PANEL -->
      <aside v-if="selectedCat" class="fmt__right">
        <template v-if="mode === 'setup'">
          <div class="fmt__summary-title">ОБЗОР</div>
          <div class="fmt__summary-card">
            <div class="fmt__summary-row">
              <span>Зарегистрировано</span><span>{{ teamCount }} команд</span>
            </div>
            <div class="fmt__summary-row">
              <span>Всего игр</span><span>{{ totalGames }}</span>
            </div>
            <div class="fmt__summary-row">
              <span>Общее время</span><span>{{ totalHours }} ч.</span>
            </div>
          </div>

          <div class="fmt__summary-title">КАТЕГОРИЯ</div>
          <div class="fmt__summary-card">
            <div class="fmt__summary-row">
              <span>Команд</span><span>{{ teamCount }}</span>
            </div>
            <div class="fmt__summary-row">
              <span>Игр в группах</span><span>{{ totalPoolGames }}</span>
            </div>
            <div v-if="hasKO" class="fmt__summary-row">
              <span>Игр в плей-офф</span><span>{{ totalKOGames }}</span>
            </div>
            <div class="fmt__summary-row">
              <span>Всего игр</span
              ><span
                ><strong>{{ totalGames }}</strong></span
              >
            </div>
            <div v-if="hasPool" class="fmt__summary-row">
              <span>Групп</span><span>{{ pools }}</span>
            </div>
            <div v-if="hasPool" class="fmt__summary-row">
              <span>Круги</span
              ><span>{{ legs === 1 ? "1 круг" : "2 круга" }}</span>
            </div>
            <div v-if="hasKO && hasPool" class="fmt__summary-row">
              <span>Выходят из группы</span
              ><span>{{ qualifiers }} команды</span>
            </div>
          </div>

          <div class="fmt__right-hint">
            Статистика рассчитана на основе текущих настроек формата.
          </div>
        </template>

        <template v-if="mode === 'games'">
          <div class="fmt__summary-title">
            АКТИВНОСТИ
            <button class="fmt__act-add"><i class="pi pi-plus" /></button>
          </div>
          <div class="fmt__act-empty">
            Нет активностей (перерывы, церемонии и т.д.).<br />
            Добавьте их кнопкой выше.
          </div>
        </template>
      </aside>
    </div>
  </div>
</template>

<style scoped lang="scss">
.fmt {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 240px);
  min-height: 500px;
  background: var(--p-surface-100, #f4f4f5);
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--p-surface-200, #e4e4e7);

  /* ── TOP BAR ── */
  &__topbar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    background: #fff;
    border-bottom: 1px solid var(--p-surface-200, #e4e4e7);
    flex-shrink: 0;
    flex-wrap: wrap;
    row-gap: 0.375rem;
  }
  &__mode-btns {
    display: flex;
    gap: 0.25rem;
    flex-shrink: 0;
  }
  &__mode-btn {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.35rem 0.75rem;
    border: 1px solid var(--p-surface-300, #d4d4d8);
    border-radius: 5px;
    background: var(--p-surface-50, #fafafa);
    font-size: 0.82rem;
    font-weight: 500;
    cursor: pointer;
    color: var(--p-text-muted-color, #6b7280);
    transition: all 0.15s;
    i {
      font-size: 0.78rem;
    }
    &--active {
      background: var(--p-surface-700, #3f3f46);
      border-color: var(--p-surface-700, #3f3f46);
      color: #fff;
    }
    &:hover:not(&--active) {
      background: var(--p-surface-100, #f4f4f5);
    }
  }
  &__topbar-right {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 0.375rem;
    flex-wrap: wrap;
  }
  &__locked-badge {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--p-orange-600, #ea580c);
    background: var(--p-orange-50, #fff7ed);
    border: 1px solid var(--p-orange-200, #fed7aa);
    border-radius: 6px;
    padding: 0.25rem 0.6rem;
    i {
      font-size: 0.8rem;
    }
  }

  /* ── BODY ── */
  &__body {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── LEFT ── */
  &__left {
    width: 240px;
    flex-shrink: 0;
    background: #fff;
    border-right: 1px solid var(--p-surface-200, #e4e4e7);
    padding: 0.875rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    overflow-y: auto;
  }
  &__cat-sel {
    width: 100%;
  }

  &__info-card {
    background: var(--p-surface-50, #fafafa);
    border: 1px solid var(--p-surface-200, #e4e4e7);
    border-radius: 6px;
    padding: 0.625rem 0.75rem;
  }
  &__info-label {
    font-size: 0.72rem;
    color: var(--p-text-muted-color, #6b7280);
  }
  &__info-val {
    font-size: 1.4rem;
    font-weight: 600;
  }

  &__seed-badge {
    display: flex;
    align-items: flex-start;
    gap: 0.4rem;
    font-size: 0.75rem;
    line-height: 1.4;
    padding: 0.5rem 0.625rem;
    border-radius: 6px;
    border: 1px solid var(--p-surface-200, #e4e4e7);
    background: var(--p-surface-50, #fafafa);
    color: var(--p-text-muted-color, #6b7280);
    i {
      margin-top: 1px;
      flex-shrink: 0;
    }
    &--ok {
      color: #16a34a;
      border-color: #bbf7d0;
      background: #f0fdf4;
    }
  }

  &__no-games {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    color: var(--p-text-muted-color, #6b7280);
    text-align: center;
    font-size: 0.82rem;
    i {
      font-size: 1.5rem;
    }
  }
  &__game-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  &__game-card {
    border-left: 3px solid var(--p-primary-color, #3b82f6);
    background: var(--p-surface-50, #fafafa);
    border-radius: 0 5px 5px 0;
    padding: 0.5rem 0.625rem;
    cursor: pointer;
    &:hover {
      background: var(--p-surface-100, #f4f4f5);
    }
  }
  &__game-title {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.78rem;
    font-weight: 600;
    margin-bottom: 0.2rem;
  }
  &__game-tag {
    font-size: 0.65rem !important;
    padding: 0.1rem 0.35rem !important;
  }
  &__game-teams {
    font-size: 0.78rem;
    color: var(--p-text-muted-color, #6b7280);
  }
  &__game-vs {
    margin: 0 0.2rem;
    font-style: italic;
  }
  &__game-stage {
    font-size: 0.7rem;
    color: var(--p-text-muted-color, #6b7280);
    margin-top: 0.1rem;
  }

  /* ── EMPTY ── */
  &__empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    color: var(--p-text-muted-color, #6b7280);
    text-align: center;
    i {
      font-size: 2rem;
    }
  }

  /* ── RIGHT ── */
  &__right {
    width: 220px;
    flex-shrink: 0;
    background: #fff;
    border-left: 1px solid var(--p-surface-200, #e4e4e7);
    padding: 0.875rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    overflow-y: auto;
  }
  &__summary-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--p-text-muted-color, #6b7280);
  }
  &__summary-card {
    background: var(--p-surface-50, #fafafa);
    border: 1px solid var(--p-surface-200, #e4e4e7);
    border-radius: 6px;
    padding: 0.5rem 0.625rem;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }
  &__summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.3rem 0;
    font-size: 0.8rem;
    border-bottom: 1px solid var(--p-surface-100, #f4f4f5);
    &:last-child {
      border-bottom: none;
    }
    span:first-child {
      color: var(--p-text-muted-color, #6b7280);
    }
    span:last-child {
      font-weight: 500;
    }
  }
  &__right-hint {
    font-size: 0.72rem;
    color: var(--p-text-muted-color, #6b7280);
    line-height: 1.5;
    margin-top: auto;
  }
  &__act-add {
    width: 22px;
    height: 22px;
    border: 1px solid var(--p-surface-300, #d4d4d8);
    border-radius: 50%;
    background: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    i {
      font-size: 0.7rem;
    }
    &:hover {
      background: var(--p-surface-100, #f4f4f5);
    }
  }
  &__act-empty {
    font-size: 0.78rem;
    color: var(--p-text-muted-color, #6b7280);
    line-height: 1.5;
    text-align: center;
    padding: 0.5rem 0;
  }
}
</style>
