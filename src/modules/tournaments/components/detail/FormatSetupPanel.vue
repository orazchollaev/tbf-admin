<script setup lang="ts">
import { inject, ref, computed } from "vue";
import Popover from "primevue/popover";
import Select from "primevue/select";
import Checkbox from "primevue/checkbox";
import Divider from "primevue/divider";
import {
  FORMAT_CTX_KEY,
  LETTERS,
  LEG_OPTIONS,
  type FormatCtx,
} from "./useFormatCtx";
import { pickName } from "../../mappers";

defineProps<{ hasPlayedMatches: boolean }>();

const ctx = inject<FormatCtx>(FORMAT_CTX_KEY)!;
const {
  hasPool,
  hasKO,
  pools,
  legs,
  qualifiers,
  thirdPlace,
  placementFifth,
  placementSeventh,
  is5x5,
  fifthAvailable,
  seventhAvailable,
  koLegs,
  teamCount,
  koTeamCount,
  catTeams,
  unassignedTeams,
  poolGroups,
  dragTeamId,
  dropGroupTarget,
  onTeamDragStart,
  onTeamDragEnd,
  onGroupDragOver,
  onGroupDragLeave,
  onGroupDrop,
  onTeamRowDragOver,
  onTeamRowDrop,
  autoSeedGroups,
  resetGroupSeeds,
  clearGroup,
  seedBoard,
  seedDropTarget,
  seedLabelDisplay,
  buildStandardSeedBoard,
  buildRandomSeedBoard,
  onSeedDragStart,
  onSeedDragEnd,
  onSeedDragOver,
  onSeedDrop,
} = ctx;

const poolGear = ref<InstanceType<typeof Popover> | null>(null);
const koGear = ref<InstanceType<typeof Popover> | null>(null);
const groupMenu = ref<InstanceType<typeof Popover> | null>(null);
const activeGroup = ref<string>("");

function openGroupMenu(e: Event, letter: string) {
  activeGroup.value = letter;
  groupMenu.value?.toggle(e);
}

const subsequentRounds = computed(() => {
  const n = seedBoard.value.length;
  if (n <= 1) return [];
  const rounds: { label: string; matchCount: number }[] = [];
  let count = Math.ceil(n / 2);
  while (count >= 1) {
    rounds.push({
      label: count === 1 ? "Финал" : `1/${count} финала`,
      matchCount: count,
    });
    count = Math.floor(count / 2);
  }
  return rounds;
});
</script>

<template>
  <div class="fmt__stages" :class="{ 'fmt__stages--locked': hasPlayedMatches }">
    <!-- ══ POOL ROUND ══ -->
    <div v-if="hasPool" class="fmt__stage fmt__stage--wide">
      <div class="fmt__stage-head">
        <span class="fmt__stage-title">
          {{ pools === 1 ? "ЛИГА" : "ГРУППОВОЙ ЭТАП" }}
          <span class="fmt__stage-sub">({{ teamCount }} команд)</span>
        </span>
        <div class="fmt__stage-actions">
          <button class="fmt__action-btn" @click="autoSeedGroups">
            <i class="pi pi-sync" /> Случайно
          </button>
          <button class="fmt__action-btn" @click="resetGroupSeeds">
            <i class="pi pi-undo" /> Сброс
          </button>
          <button class="fmt__gear" @click="poolGear?.toggle($event)">
            <i class="pi pi-cog" />
          </button>
        </div>
      </div>

      <div class="fmt__dnd-area">
        <!-- UNASSIGNED -->
        <div
          v-if="pools > 1"
          class="fmt__pool fmt__pool--unassigned"
          :class="{
            'fmt__pool--dragover': dropGroupTarget === '__unassigned__',
          }"
          @dragover="onGroupDragOver($event, '__unassigned__')"
          @dragleave="onGroupDragLeave($event)"
          @drop="onGroupDrop($event, null)"
        >
          <div class="fmt__pool-head">
            <span>Нераспределённые</span>
            <span class="fmt__pool-count">{{ unassignedTeams.length }}</span>
          </div>
          <div
            v-for="team in unassignedTeams"
            :key="team.id"
            class="fmt__pool-row fmt__pool-row--draggable"
            :class="{ 'fmt__pool-row--dragging': dragTeamId === team.id }"
            draggable="true"
            @dragstart="onTeamDragStart($event, team.id)"
            @dragend="onTeamDragEnd"
          >
            <i class="pi pi-users fmt__pool-icon" />
            <span class="fmt__pool-name">{{ pickName(team.name) }}</span>
            <i class="pi pi-bars fmt__pool-drag-handle" />
          </div>
          <div v-if="!unassignedTeams.length" class="fmt__pool-empty">
            Все распределены
          </div>
        </div>

        <!-- GROUPS -->
        <div
          v-for="(pg, gi) in poolGroups"
          :key="pg.label"
          class="fmt__pool"
          :class="{ 'fmt__pool--dragover': dropGroupTarget === LETTERS[gi] }"
          @dragover="onGroupDragOver($event, LETTERS[gi])"
          @dragleave="onGroupDragLeave($event)"
          @drop="onGroupDrop($event, LETTERS[gi])"
        >
          <div class="fmt__pool-head">
            <span>{{ pg.label }}</span>
            <i
              class="pi pi-ellipsis-h fmt__pool-menu-btn"
              @click.stop="openGroupMenu($event, LETTERS[gi])"
            />
          </div>
          <template v-if="pools > 1">
            <div
              v-for="team in catTeams.filter((t) => t.group === LETTERS[gi])"
              :key="team.id"
              class="fmt__pool-row fmt__pool-row--draggable"
              :class="{ 'fmt__pool-row--dragging': dragTeamId === team.id }"
              draggable="true"
              @dragstart="onTeamDragStart($event, team.id)"
              @dragend="onTeamDragEnd"
              @dragover="onTeamRowDragOver($event, team.id)"
              @drop="onTeamRowDrop($event, team.id)"
            >
              <i class="pi pi-users fmt__pool-icon" />
              <span class="fmt__pool-name">{{ pickName(team.name) }}</span>
              <i class="pi pi-bars fmt__pool-drag-handle" />
            </div>
            <div
              v-if="!catTeams.filter((t) => t.group === LETTERS[gi]).length"
              class="fmt__pool-empty"
            >
              Перетащите команды сюда
            </div>
          </template>
          <template v-else>
            <div v-for="entry in pg.entries" :key="entry" class="fmt__pool-row">
              <i class="pi pi-users fmt__pool-icon" />
              <span class="fmt__pool-name">{{ entry }}</span>
              <span class="fmt__pool-score">0</span>
            </div>
          </template>
        </div>
      </div>

      <button
        class="fmt__remove-phase"
        @click="
          hasPool = false;
          if (!hasKO) hasKO = true;
        "
      >
        <i class="pi pi-times" /> Убрать групповой этап
      </button>
    </div>

    <!-- Add pool -->
    <div v-else class="fmt__add-phase" @click="hasPool = true">
      <i class="pi pi-plus" />
      <span>Добавить групповой этап</span>
    </div>

    <!-- ══ KNOCKOUT ROUND ══ -->
    <div v-if="hasKO" class="fmt__stage fmt__stage--wide">
      <div class="fmt__stage-head">
        <span class="fmt__stage-title">
          ПЛЕЙ-ОФФ
          <span class="fmt__stage-sub">({{ koTeamCount }} команд)</span>
        </span>
        <div class="fmt__stage-actions">
          <button class="fmt__action-btn" @click="buildStandardSeedBoard">
            <i class="pi pi-star" /> Стандарт
          </button>
          <button class="fmt__action-btn" @click="buildRandomSeedBoard">
            <i class="pi pi-sync" /> Случайно
          </button>
          <button class="fmt__gear" @click="koGear?.toggle($event)">
            <i class="pi pi-cog" />
          </button>
        </div>
      </div>

      <div class="fmt__ko-board">
        <div class="fmt__ko-board-col">
          <div class="fmt__ko-label">
            {{
              seedBoard.length === 1 ? "Финал" : `1/${seedBoard.length} финала`
            }}
          </div>
          <div v-for="(match, mi) in seedBoard" :key="mi" class="fmt__ko-match">
            <div
              class="fmt__ko-team fmt__ko-team--draggable"
              :class="{
                'fmt__ko-team--dragover': seedDropTarget === `${mi}-home`,
              }"
              draggable="true"
              @dragstart="onSeedDragStart($event, match.home, mi, 'home')"
              @dragend="onSeedDragEnd"
              @dragover.prevent="onSeedDragOver($event, `${mi}-home`)"
              @dragleave="() => {}"
              @drop.prevent="onSeedDrop(mi, 'home')"
            >
              <i class="pi pi-users" />
              <span>{{ seedLabelDisplay(match.home) }}</span>
              <i class="pi pi-bars fmt__pool-drag-handle" />
            </div>
            <div
              class="fmt__ko-team fmt__ko-team--draggable"
              :class="{
                'fmt__ko-team--dragover': seedDropTarget === `${mi}-away`,
              }"
              draggable="true"
              @dragstart="onSeedDragStart($event, match.away, mi, 'away')"
              @dragend="onSeedDragEnd"
              @dragover.prevent="onSeedDragOver($event, `${mi}-away`)"
              @dragleave="() => {}"
              @drop.prevent="onSeedDrop(mi, 'away')"
            >
              <i class="pi pi-users" />
              <span>{{ seedLabelDisplay(match.away) }}</span>
              <i class="pi pi-bars fmt__pool-drag-handle" />
            </div>
          </div>
        </div>

        <div
          v-for="(round, ri) in subsequentRounds"
          :key="ri"
          class="fmt__ko-board-col"
        >
          <div class="fmt__ko-label">{{ round.label }}</div>
          <div v-for="mi in round.matchCount" :key="mi" class="fmt__ko-match">
            <div class="fmt__ko-team fmt__ko-team--auto">
              <i class="pi pi-users" /> Победитель
            </div>
            <div class="fmt__ko-team fmt__ko-team--auto">
              <i class="pi pi-users" /> Победитель
            </div>
          </div>
        </div>
      </div>

      <div class="fmt__consolation">
        <span v-if="thirdPlace" class="fmt__con-badge"
          ><i class="pi pi-check" /> Матч за 3-е место</span
        >
        <span v-if="placementFifth" class="fmt__con-badge"
          ><i class="pi pi-check" /> Матч за 5-е место</span
        >
        <span v-if="placementSeventh" class="fmt__con-badge"
          ><i class="pi pi-check" /> Матч за 7-е место</span
        >
      </div>

      <button class="fmt__remove-phase" @click="hasKO = false">
        <i class="pi pi-times" /> Убрать плей-офф
      </button>
    </div>

    <!-- add playoff (no KO) -->
    <div v-else-if="!hasKO" class="fmt__gs-third">
      <div class="fmt__add-phase" @click="hasKO = true">
        <i class="pi pi-plus" />
        <span>Добавить плей-офф</span>
      </div>
    </div>
  </div>

  <!-- POOL GEAR POPOVER -->
  <Popover ref="poolGear" class="fmt__pop">
    <div class="fmt__pop-body">
      <div class="fmt__pop-label">Количество групп</div>
      <div class="fmt__stepper">
        <button @click="pools = Math.max(1, pools - 1)">−</button>
        <span>{{ pools }}</span>
        <button @click="pools++">+</button>
      </div>

      <div class="fmt__pop-label">Круги в группе</div>
      <Select
        v-model="legs"
        :options="LEG_OPTIONS"
        option-label="label"
        option-value="value"
        class="fmt__pop-sel"
      />

      <template v-if="hasKO">
        <Divider />
        <div class="fmt__pop-label">Выходят из каждой группы</div>
        <div class="fmt__stepper">
          <button @click="qualifiers = Math.max(1, qualifiers - 1)">−</button>
          <span>{{ qualifiers }}</span>
          <button @click="qualifiers++">+</button>
        </div>
      </template>

      <Divider />
      <button class="fmt__pop-action">Сбросить посев</button>
      <button class="fmt__pop-action">Авто-посев команд</button>
    </div>
  </Popover>

  <!-- GROUP MENU POPOVER -->
  <Popover ref="groupMenu" class="fmt__pop">
    <div class="fmt__pop-body">
      <button
        class="fmt__pop-action fmt__pop-action--danger"
        @click="
          clearGroup(activeGroup);
          groupMenu?.hide();
        "
      >
        <i class="pi pi-times-circle" /> Очистить группу {{ activeGroup }}
      </button>
    </div>
  </Popover>

  <!-- KO GEAR POPOVER -->
  <Popover ref="koGear" class="fmt__pop">
    <div class="fmt__pop-body">
      <div class="fmt__pop-label">Команд в плей-офф</div>
      <div class="fmt__stepper fmt__stepper--ro">
        <span>{{ koTeamCount }}</span>
      </div>
      <small class="fmt__pop-hint">Определяется: групп × выходящих</small>

      <Divider />
      <div class="fmt__pop-label">Матчей за раунд (ayak)</div>
      <div class="fmt__stepper">
        <button @click="koLegs = Math.max(1, koLegs - 1) as 1 | 2 | 3">
          −
        </button>
        <span>{{ koLegs }}</span>
        <button @click="koLegs = Math.min(3, koLegs + 1) as 1 | 2 | 3">
          +
        </button>
      </div>
      <small class="fmt__pop-hint"
        >1 = один матч · 2 = два матч · 3 = best-of-3</small
      >

      <Divider />
      <div class="fmt__pop-check">
        <Checkbox v-model="thirdPlace" :binary="true" input-id="ko-third" />
        <label for="ko-third">Матч за 3-е место</label>
      </div>
      <template v-if="is5x5">
        <div v-if="fifthAvailable" class="fmt__pop-check">
          <Checkbox
            v-model="placementFifth"
            :binary="true"
            input-id="ko-fifth"
          />
          <label for="ko-fifth">Матч за 5-е место</label>
        </div>
        <div v-if="seventhAvailable" class="fmt__pop-check">
          <Checkbox
            v-model="placementSeventh"
            :binary="true"
            input-id="ko-seventh"
          />
          <label for="ko-seventh">Матч за 7-е место</label>
        </div>
      </template>

      <!-- <Divider />
      <div class="fmt__pop-section">Авто-посев</div>
      <button class="fmt__pop-action">Стандартный</button> -->
    </div>
  </Popover>
</template>

<style scoped lang="scss">
.fmt__stages {
  flex: 1;
  display: flex;
  gap: 1rem;
  padding: 1rem;
  overflow-x: auto;
  overflow-y: auto;
  align-items: flex-start;
  &--locked {
    pointer-events: none;
    opacity: 0.55;
    user-select: none;
  }
}

.fmt {
  &__stage {
    width: 240px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    &--wide {
      width: auto;
      min-width: 280px;
    }
  }
  &__stage-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  &__stage-title {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  &__stage-sub {
    font-weight: 400;
    color: var(--p-text-muted-color, #6b7280);
  }
  &__stage-actions {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  &__gear {
    width: 26px;
    height: 26px;
    flex-shrink: 0;
    border: 1px solid var(--p-surface-300, #d4d4d8);
    border-radius: 4px;
    background: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--p-text-muted-color, #6b7280);
    &:hover {
      background: var(--p-surface-100, #f4f4f5);
    }
    i {
      font-size: 0.75rem;
    }
  }
  &__action-btn {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--p-surface-300, #d4d4d8);
    border-radius: 4px;
    background: #fff;
    font-size: 0.72rem;
    cursor: pointer;
    color: var(--p-text-muted-color, #6b7280);
    &:hover {
      background: var(--p-surface-50, #fafafa);
      color: var(--p-text-color, #18181b);
    }
    i {
      font-size: 0.7rem;
    }
  }
  &__dnd-area {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  /* Pool */
  &__pool {
    background: #fff;
    border: 1px solid var(--p-surface-200, #e4e4e7);
    border-radius: 6px;
    overflow: hidden;
    &--unassigned {
      border-style: dashed;
      background: var(--p-surface-50, #fafafa);
    }
    &--dragover {
      border-color: var(--p-primary-color, #3b82f6);
      background: #eff6ff;
    }
  }
  &__pool-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.4rem 0.625rem;
    font-size: 0.78rem;
    font-weight: 600;
    background: var(--p-surface-50, #fafafa);
    border-bottom: 1px solid var(--p-surface-200, #e4e4e7);
    i {
      color: var(--p-text-muted-color, #6b7280);
      cursor: pointer;
      font-size: 0.75rem;
    }
  }
  &__pool-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.625rem;
    font-size: 0.78rem;
    border-bottom: 1px solid var(--p-surface-100, #f4f4f5);
    &:last-child {
      border-bottom: none;
    }
    &--draggable {
      cursor: grab;
      &:active {
        cursor: grabbing;
      }
      &:hover {
        background: var(--p-surface-50, #fafafa);
      }
    }
    &--dragging {
      opacity: 0.4;
    }
  }
  &__pool-icon {
    color: var(--p-primary-color, #3b82f6);
    font-size: 0.8rem;
  }
  &__pool-name {
    flex: 1;
  }
  &__pool-score {
    color: var(--p-text-muted-color, #6b7280);
    min-width: 12px;
    text-align: right;
  }
  &__pool-count {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--p-text-muted-color, #6b7280);
  }
  &__pool-empty {
    padding: 0.5rem 0.625rem;
    font-size: 0.75rem;
    color: var(--p-text-muted-color, #6b7280);
    font-style: italic;
    text-align: center;
  }
  &__pool-drag-handle {
    color: var(--p-surface-400, #a1a1aa);
    font-size: 0.75rem;
    flex-shrink: 0;
  }
  &__pool-menu-btn {
    cursor: pointer;
    font-size: 0.78rem;
    color: var(--p-text-muted-color, #6b7280);
    padding: 2px 4px;
    border-radius: 3px;
    &:hover {
      background: var(--p-surface-200, #e4e4e7);
      color: var(--p-text-color, #18181b);
    }
  }

  /* KO board */
  &__ko-board {
    display: flex;
    gap: 0.75rem;
    overflow-x: auto;
  }
  &__ko-board-col {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    min-width: 140px;
  }
  &__ko-label {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--p-text-muted-color, #6b7280);
    text-align: center;
  }
  &__ko-match {
    background: #fff;
    border: 1px solid var(--p-surface-200, #e4e4e7);
    border-radius: 5px;
    overflow: hidden;
  }
  &__ko-team {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.45rem;
    font-size: 0.75rem;
    border-bottom: 1px solid var(--p-surface-100, #f4f4f5);
    &:last-child {
      border-bottom: none;
    }
    i {
      color: var(--p-primary-color, #3b82f6);
      font-size: 0.78rem;
    }
    &--draggable {
      cursor: grab;
      user-select: none;
      &:hover {
        background: var(--p-surface-50, #fafafa);
      }
    }
    &--dragover {
      background: #eff6ff;
      border-color: var(--p-primary-color, #3b82f6);
    }
    &--auto {
      color: var(--p-text-muted-color, #6b7280);
      font-style: italic;
      i {
        color: var(--p-surface-400, #a1a1aa);
      }
    }
  }

  /* Consolation */
  &__consolation {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }
  &__con-badge {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.72rem;
    padding: 0.25rem 0.5rem;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 4px;
    color: #16a34a;
    i {
      font-size: 0.7rem;
    }
  }

  &__gs-third {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.5rem;
    align-self: flex-start;
  }

  &__add-phase {
    width: 200px;
    flex-shrink: 0;
    border: 2px dashed var(--p-surface-300, #d4d4d8);
    border-radius: 8px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    color: var(--p-text-muted-color, #6b7280);
    font-size: 0.82rem;
    transition: all 0.15s;
    i {
      font-size: 1.25rem;
    }
    &:hover {
      border-color: var(--p-primary-color, #3b82f6);
      color: var(--p-primary-color, #3b82f6);
    }
  }
  &__remove-phase {
    background: none;
    border: none;
    padding: 0.25rem 0;
    font-size: 0.75rem;
    color: var(--p-text-muted-color, #6b7280);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.3rem;
    &:hover {
      color: var(--p-red-500, #ef4444);
    }
    i {
      font-size: 0.7rem;
    }
  }
}

/* Popovers */
.fmt__pop {
  :deep(.p-popover-content) {
    padding: 0;
  }
}
.fmt__pop-body {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.75rem;
  min-width: 210px;
}
.fmt__pop-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--p-text-muted-color, #6b7280);
}
.fmt__pop-hint {
  font-size: 0.7rem;
  color: var(--p-text-muted-color, #6b7280);
  margin-top: -0.25rem;
}
.fmt__pop-sel {
  width: 100%;
}
.fmt__pop-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.83rem;
  label {
    cursor: pointer;
  }
  &--off {
    opacity: 0.5;
  }
}
.fmt__pop-section {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--p-text-muted-color, #6b7280);
}
.fmt__pop-action {
  background: none;
  border: none;
  padding: 0.2rem 0;
  font-size: 0.83rem;
  cursor: pointer;
  text-align: left;
  color: var(--p-text-color, #18181b);
  display: flex;
  align-items: center;
  gap: 0.35rem;
  &:hover {
    color: var(--p-primary-color, #3b82f6);
  }
  &--danger {
    &:hover {
      color: var(--p-red-500, #ef4444);
    }
  }
}
.fmt__stepper {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1px solid var(--p-surface-300, #d4d4d8);
  border-radius: 5px;
  overflow: hidden;
  width: fit-content;
  button {
    width: 30px;
    height: 30px;
    background: var(--p-surface-50, #fafafa);
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    &:hover {
      background: var(--p-surface-100, #f4f4f5);
    }
  }
  span {
    min-width: 32px;
    text-align: center;
    font-weight: 600;
    font-size: 0.9rem;
  }
  &--ro {
    border: none;
    span {
      font-size: 1rem;
    }
  }
}
</style>
