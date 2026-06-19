<script setup lang="ts">
import { ref } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useTournamentStore } from "../../store/tournament.store";
import TeamForm from "./TeamForm.vue";
import TeamRosterDialog from "./TeamRosterDialog.vue";
import { pickName } from "../../mappers";
import type { Team } from "../../types";

const store = useTournamentStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
} = useCrudList<Team>({
  createLabel: "Добавить команду",
  editLabel: "Редактировать команду",
  reload: () => {},
  onSearch: () => {},
});

const rosterVisible = ref(false);
const rosterTeam = ref<Team | null>(null);
const rosterRole = ref<"player" | "coach">("player");

function openRoster(team: Team, role: "player" | "coach"): void {
  rosterTeam.value = team;
  rosterRole.value = role;
  rosterVisible.value = true;
}

function onDelete(t: Team): void {
  confirmDelete({
    header: "Удаление команды",
    message: `Удалить «${pickName(t.name)}»?`,
    onAccept: async () => {
      try {
        await store.removeTeam(t);
        notify.success("Команда удалена.");
      } catch {
        notify.error("Не удалось удалить команду.");
      }
    },
  });
}
</script>

<template>
  <div class="tab">
    <div class="tab__toolbar">
      <p class="tab__hint">
        Команды независимы от клубов — состав формируется вручную.
      </p>
      <Button label="Добавить команду" icon="pi pi-plus" @click="openCreate" />
    </div>

    <DataTable :value="store.teams" data-key="id" striped-rows>
      <template #empty>
        <div class="tab__empty">
          <i class="pi pi-users" />
          <p>Команды ещё не добавлены.</p>
          <Button
            label="Добавить команду"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Команда">
        <template #body="{ data }">{{ pickName(data.name) }}</template>
      </Column>
      <Column header="Категория">
        <template #body="{ data }">
          <Tag
            v-if="data.category_id"
            :value="store.categoryName(data.category_id)"
            severity="secondary"
          />
          <span v-else class="tab__muted">Не назначена</span>
        </template>
      </Column>
      <Column header="Игроки" style="width: 100px">
        <template #body="{ data }">{{ data.players.length }}</template>
      </Column>
      <Column header="Тренеры" style="width: 100px">
        <template #body="{ data }">{{ data.coaches.length }}</template>
      </Column>
      <Column header="" style="width: 160px">
        <template #body="{ data }">
          <div class="tab__actions">
            <Button
              v-tooltip.top="'Игроки'"
              icon="pi pi-user-plus"
              severity="secondary"
              text
              rounded
              @click="openRoster(data, 'player')"
            />
            <Button
              v-tooltip.top="'Тренеры'"
              icon="pi pi-id-card"
              severity="secondary"
              text
              rounded
              @click="openRoster(data, 'coach')"
            />
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              @click="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

    <TeamRosterDialog
      v-if="rosterTeam"
      v-model:visible="rosterVisible"
      :team="rosterTeam"
      :role="rosterRole"
    />

    <AppModal v-model:visible="showForm" :header="modalHeader" width="600px">
      <TeamForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :team="editing"
        @saved="onSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="formRef?.submitting"
          @click="submitForm"
        />
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
