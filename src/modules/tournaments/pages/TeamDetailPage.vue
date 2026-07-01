<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import Button from "primevue/button";
import Tag from "primevue/tag";
import ProgressSpinner from "primevue/progressspinner";
import { useNotify } from "@/shared/composables/useNotify";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { resolveFileUrl } from "@/shared/api";
import { useTournamentStore } from "../store/tournament.store";
import { pickName } from "../mappers";
import TeamRosterDialog from "../components/detail/TeamRosterDialog.vue";
import type { RosterMember } from "../types";

const route = useRoute();
const router = useRouter();
const store = useTournamentStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const tournamentId = computed(() => Number(route.params.id));
const teamId = computed(() => Number(route.params.teamId));

const team = computed(() => store.teams.find((t) => t.id === teamId.value));

const rosterVisible = ref(false);
const rosterRole = ref<"player" | "coach">("player");

onMounted(() => {
  if (store.tournament?.id !== tournamentId.value) {
    store.loadDetail(tournamentId.value);
  }
  store.loadTeamDetail(teamId.value);
});

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s.charAt(0))
    .join("")
    .toUpperCase();
}

function openRoster(role: "player" | "coach"): void {
  rosterRole.value = role;
  rosterVisible.value = true;
}

function onRemove(role: "player" | "coach", member: RosterMember): void {
  if (!team.value) return;
  const t = team.value;
  confirmDelete({
    header: role === "player" ? "Удаление игрока" : "Удаление тренера",
    message: `Убрать «${member.name}» из состава?`,
    onAccept: async () => {
      try {
        await store.removeRosterMember(t, role, member);
        notify.success("Состав обновлён.");
      } catch {
        notify.error("Не удалось обновить состав.");
      }
    },
  });
}

function goBack(): void {
  router.push({
    name: "tournament-detail",
    params: { id: tournamentId.value },
    query: { tab: "teams" },
  });
}
</script>

<template>
  <section class="team-detail">
    <div v-if="store.loading && !team" class="team-detail__loading">
      <ProgressSpinner />
    </div>

    <div v-else-if="!team" class="team-detail__missing">
      <i class="pi pi-exclamation-triangle" />
      <p>Команда не найдена.</p>
      <Button label="К командам" @click="goBack" />
    </div>

    <template v-else>
      <header class="team-detail__header">
        <Button
          icon="pi pi-arrow-left"
          severity="secondary"
          text
          rounded
          aria-label="Назад"
          @click="goBack"
        />
        <div class="team-detail__heading">
          <h2 class="team-detail__title">{{ pickName(team.name) }}</h2>
          <Tag
            v-if="team.category_id"
            :value="store.categoryName(team.category_id)"
            severity="secondary"
          />
          <span v-else class="team-detail__muted">Категория не назначена</span>
        </div>
      </header>

      <div class="team-detail__grid">
        <!-- Oyuncular -->
        <div class="roster-card">
          <div class="roster-card__head">
            <h3 class="roster-card__title">
              <i class="pi pi-users" /> Игроки
              <span class="roster-card__count">{{ team.players.length }}</span>
            </h3>
            <Button
              label="Добавить"
              icon="pi pi-user-plus"
              size="small"
              @click="openRoster('player')"
            />
          </div>

          <ul v-if="team.players.length" class="roster-card__list">
            <li v-for="m in team.players" :key="m.id" class="roster-card__item">
              <div class="roster-card__avatar">
                <img
                  v-if="m.image_path"
                  :src="resolveFileUrl(m.image_path)"
                  :alt="m.name"
                  class="roster-card__avatar-img"
                />
                <span v-else>{{ initials(m.name) }}</span>
              </div>
              <span class="roster-card__name">
                {{ m.name }}
                <span
                  v-if="m.is_national"
                  class="fi fi-tm roster-card__flag"
                  title="Национальная сборная"
                />
              </span>
              <span v-if="m.number" class="roster-card__number">
                #{{ m.number }}
              </span>
              <Button
                icon="pi pi-times"
                severity="danger"
                text
                rounded
                size="small"
                @click="onRemove('player', m)"
              />
            </li>
          </ul>
          <div v-else class="roster-card__empty">Игроки не добавлены.</div>
        </div>

        <!-- Antrenörler -->
        <div class="roster-card">
          <div class="roster-card__head">
            <h3 class="roster-card__title">
              <i class="pi pi-id-card" /> Тренеры
              <span class="roster-card__count">{{ team.coaches.length }}</span>
            </h3>
            <Button
              label="Добавить"
              icon="pi pi-user-plus"
              size="small"
              @click="openRoster('coach')"
            />
          </div>

          <ul v-if="team.coaches.length" class="roster-card__list">
            <li v-for="m in team.coaches" :key="m.id" class="roster-card__item">
              <div class="roster-card__avatar">
                <img
                  v-if="m.image_path"
                  :src="resolveFileUrl(m.image_path)"
                  :alt="m.name"
                  class="roster-card__avatar-img"
                />
                <span v-else>{{ initials(m.name) }}</span>
              </div>
              <span class="roster-card__name">
                {{ m.name }}
                <span
                  v-if="m.is_national"
                  class="fi fi-tm roster-card__flag"
                  title="Национальная сборная"
                />
              </span>
              <Button
                icon="pi pi-times"
                severity="danger"
                text
                rounded
                size="small"
                @click="onRemove('coach', m)"
              />
            </li>
          </ul>
          <div v-else class="roster-card__empty">Тренеры не добавлены.</div>
        </div>
      </div>

      <TeamRosterDialog
        v-model:visible="rosterVisible"
        :team="team"
        :role="rosterRole"
      />
    </template>
  </section>
</template>

<style scoped lang="scss">
.team-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__loading,
  &__missing {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 60px 0;
    color: var(--p-text-muted-color);
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__heading {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  &__title {
    margin: 0;
    font-size: 1.4rem;
  }

  &__muted {
    color: var(--p-text-muted-color);
    font-size: 0.9rem;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 16px;
  }
}

.roster-card {
  border: 1px solid var(--p-content-border-color);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--p-content-background);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__title {
    margin: 0;
    font-size: 1.05rem;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__count {
    background: var(--p-content-hover-background);
    color: var(--p-text-muted-color);
    font-size: 0.78rem;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 99px;
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 10px;
    border-radius: 8px;

    &:hover {
      background: var(--p-content-hover-background);
    }
  }

  &__avatar {
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    overflow: hidden;
    background: var(--p-content-hover-background);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--p-text-muted-color);
    letter-spacing: 0.5px;
  }

  &__avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__name {
    flex: 1;
    min-width: 0;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__flag {
    width: 16px !important;
    height: 12px !important;
    background-size: cover !important;
    flex-shrink: 0;
    border-radius: 2px;
    display: inline-block;
  }

  &__number {
    flex-shrink: 0;
    font-size: 0.82rem;
    color: var(--p-text-muted-color);
    font-weight: 600;
  }

  &__empty {
    padding: 16px 0;
    text-align: center;
    color: var(--p-text-muted-color);
    font-size: 0.9rem;
  }
}
</style>
