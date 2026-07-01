<script setup lang="ts">
import { computed, onMounted } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import AppModal from "@/shared/components/AppModal.vue";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useDocumentsStore } from "../store/documents.store";
import { pickDocumentName, formatFileSize } from "../mappers";
import { DOCUMENT_CATEGORIES } from "../types";
import DocumentForm from "../components/DocumentForm.vue";
import type { Document } from "../types";

const documentsStore = useDocumentsStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const loadingRows = computed(() => skeletonRows(8));
const initialLoading = computed(
  () => documentsStore.loading && !documentsStore.loaded,
);

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
} = useCrudList<Document>({
  createLabel: "Добавить документ",
  editLabel: "Редактировать документ",
  reload: documentsStore.fetchDocuments,
  onSearch: () => {},
});

onMounted(() => {
  documentsStore.fetchDocuments();
});

function onCategoryChange(id: number): void {
  documentsStore.setCategory(id);
}

function onDelete(doc: Document): void {
  confirmDelete({
    header: "Удаление документа",
    message: `Удалить «${pickDocumentName(doc)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await documentsStore.removeDocument(doc.id);
        notify.success("Документ удалён.");
      } catch {
        notify.error("Не удалось удалить документ.");
      }
    },
  });
}
</script>

<template>
  <section class="documents">
    <div class="documents__header">
      <h2 class="documents__title">Документы</h2>
      <div class="documents__toolbar">
        <Select
          :model-value="documentsStore.category"
          :options="DOCUMENT_CATEGORIES"
          option-label="label"
          option-value="id"
          placeholder="Категория"
          @update:model-value="onCategoryChange"
        />
        <Button
          label="Добавить документ"
          icon="pi pi-plus"
          @click="openCreate"
        />
      </div>
    </div>

    <DataTable
      :value="initialLoading ? loadingRows : documentsStore.documents"
      data-key="id"
      striped-rows
    >
      <template #empty>
        <div v-if="!initialLoading" class="documents__empty">
          <i class="pi pi-inbox" />
          <p>Документы не найдены.</p>
          <Button
            label="Добавить документ"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Название">
        <template #body="{ data }">
          <Skeleton v-if="initialLoading" width="70%" />
          <template v-else>{{ pickDocumentName(data) }}</template>
        </template>
      </Column>

      <Column header="Размер" style="width: 120px">
        <template #body="{ data }">
          <Skeleton v-if="initialLoading" width="50%" />
          <template v-else>{{ formatFileSize(data.size) }}</template>
        </template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <Skeleton v-if="initialLoading" width="80px" height="2rem" />
          <div v-else class="documents__actions">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              aria-label="Редактировать"
              @click="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              aria-label="Удалить"
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

    <AppModal v-model:visible="showForm" :header="modalHeader">
      <DocumentForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :document="editing"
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
  </section>
</template>

<style scoped lang="scss">
@use "../styles/documents.scss";
</style>
