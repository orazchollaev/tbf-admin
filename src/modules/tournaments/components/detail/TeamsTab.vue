<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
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
import { pickName } from "../../mappers";
import type { Team } from "../../types";

const store = useTournamentStore();
const notify = useNotify();
const route = useRoute();
const router = useRouter();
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

function openTeam(team: Team): void {
  router.push({
    name: "tournament-team-detail",
    params: { id: route.params.id, teamId: team.id },
  });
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

    <DataTable
      :value="store.teams"
      data-key="id"
      striped-rows
      row-hover
      class="tab__clickable"
      @row-click="openTeam($event.data)"
    >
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
      <Column header="" style="width: 110px">
        <template #body="{ data }">
          <div class="tab__actions">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              @click.stop="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              @click.stop="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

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

.tab__clickable :deep(tbody tr) {
  cursor: pointer;
}
</style>
