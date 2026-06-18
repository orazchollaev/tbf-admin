<script setup lang="ts">
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useTournamentStore } from "../../store/tournament.store";
import CourtForm from "./CourtForm.vue";
import { pickName } from "../../mappers";
import { COURT_STATUS_OPTIONS, type Court } from "../../types";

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
} = useCrudList<Court>({
  createLabel: "Добавить площадку",
  editLabel: "Редактировать площадку",
  reload: () => {},
  onSearch: () => {},
});

function statusMeta(v: string) {
  return COURT_STATUS_OPTIONS.find((s) => s.value === v);
}

function onDelete(c: Court): void {
  confirmDelete({
    header: "Удаление площадки",
    message: `Удалить «${pickName(c.name)}»?`,
    onAccept: async () => {
      try {
        await store.removeCourt(c);
        notify.success("Площадка удалена.");
      } catch {
        notify.error("Не удалось удалить площадку.");
      }
    },
  });
}
</script>

<template>
  <div class="tab">
    <div class="tab__toolbar">
      <p class="tab__hint">
        Можно использовать несколько площадок, городов и залов (особенно для
        3x3).
      </p>
      <Button label="Добавить площадку" icon="pi pi-plus" @click="openCreate" />
    </div>

    <DataTable :value="store.courts" data-key="id" striped-rows>
      <template #empty>
        <div class="tab__empty">
          <i class="pi pi-map-marker" />
          <p>Площадки ещё не добавлены.</p>
          <Button
            label="Добавить площадку"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Название">
        <template #body="{ data }">{{ pickName(data.name) }}</template>
      </Column>
      <Column header="Город">
        <template #body="{ data }">{{ pickName(data.city) }}</template>
      </Column>
      <Column header="Зал">
        <template #body="{ data }">{{ pickName(data.gym) }}</template>
      </Column>
      <Column header="Статус" style="width: 130px">
        <template #body="{ data }">
          <Tag
            :value="statusMeta(data.status)?.label"
            :severity="statusMeta(data.status)?.severity"
          />
        </template>
      </Column>
      <Column header="" style="width: 100px">
        <template #body="{ data }">
          <div class="tab__actions">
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

    <AppModal v-model:visible="showForm" :header="modalHeader" width="520px">
      <CourtForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :court="editing"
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
