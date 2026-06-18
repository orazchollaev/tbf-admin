<script setup lang="ts">
import { computed } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useTournamentStore } from "../../store/tournament.store";
import CategoryForm from "./CategoryForm.vue";
import { pickName } from "../../mappers";
import { GENDER_OPTIONS, type Category } from "../../types";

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
} = useCrudList<Category>({
  createLabel: "Добавить категорию",
  editLabel: "Редактировать категорию",
  reload: () => {},
  onSearch: () => {},
});

const rows = computed(() => store.sortedCategories);

function genderLabel(v: string): string {
  return GENDER_OPTIONS.find((g) => g.value === v)?.label ?? v;
}
function ageLabel(id: number | null): string {
  if (id == null) return "—";
  const a = store.ageCategories.find((a) => a.id === id);
  return a ? pickName(a.label) : "—";
}

function onDelete(c: Category): void {
  confirmDelete({
    header: "Удаление категории",
    message: `Удалить «${pickName(c.name)}» вместе с её матчами? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeCategory(c);
        notify.success("Категория удалена.");
      } catch {
        notify.error("Не удалось удалить категорию.");
      }
    },
  });
}
</script>

<template>
  <div class="tab">
    <div class="tab__toolbar">
      <p class="tab__hint">
        В турнире может быть несколько категорий, каждая со своим форматом.
      </p>
      <Button
        label="Добавить категорию"
        icon="pi pi-plus"
        @click="openCreate"
      />
    </div>

    <DataTable :value="rows" data-key="id" striped-rows>
      <template #empty>
        <div class="tab__empty">
          <i class="pi pi-sitemap" />
          <p>Категории ещё не добавлены.</p>
          <Button
            label="Добавить категорию"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Категория">
        <template #body="{ data }">{{ pickName(data.name) }}</template>
      </Column>
      <Column header="Пол" style="width: 120px">
        <template #body="{ data }">
          <Tag :value="genderLabel(data.gender)" severity="secondary" />
        </template>
      </Column>
      <Column header="Возраст" style="width: 130px">
        <template #body="{ data }">{{
          ageLabel(data.age_category_id)
        }}</template>
      </Column>
      <Column header="Команды" style="width: 100px">
        <template #body="{ data }">{{
          store.teamsFor(data.id).length
        }}</template>
      </Column>
      <Column header="Матчи" style="width: 90px">
        <template #body="{ data }">{{
          store.matchesFor(data.id).length
        }}</template>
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

    <AppModal v-model:visible="showForm" :header="modalHeader" width="560px">
      <CategoryForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :category="editing"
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
