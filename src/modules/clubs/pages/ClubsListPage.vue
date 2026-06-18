<script setup lang="ts">
import { computed, onMounted } from "vue";
import DataTable, { type DataTablePageEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import InputText from "primevue/inputtext";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useClubsStore } from "../store/clubs.store";
import { pickClubName, pickLocalized } from "../mappers";
import ClubForm from "../components/ClubForm.vue";
import type { Club } from "../types";

const clubsStore = useClubsStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

// Yükleme sırasında gerçek veri yerine bağlanan shimmer placeholder satırları
// (sayfa boyutu kadar satır gösterilir).
const loadingRows = computed(() => skeletonRows(clubsStore.pageSize));

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
  search,
  onSearchInput,
} = useCrudList<Club>({
  createLabel: "Добавить клуб",
  editLabel: "Редактировать клуб",
  reload: clubsStore.fetchClubs,
  onSearch: clubsStore.searchClubs,
});

onMounted(() => {
  clubsStore.fetchClubs();
});

function onPage(event: DataTablePageEvent): void {
  clubsStore.setClubsPage(event.page + 1);
}

function onDelete(club: Club): void {
  confirmDelete({
    header: "Удаление клуба",
    message: `Удалить «${pickClubName(club)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await clubsStore.removeClub(club.id);
        notify.success("Клуб удалён.");
      } catch {
        notify.error("Не удалось удалить клуб.");
      }
    },
  });
}
</script>

<template>
  <section class="clubs">
    <div class="clubs__header">
      <h2 class="clubs__title">Клубы</h2>
      <div class="clubs__toolbar">
        <IconField>
          <InputIcon class="pi pi-search" />
          <InputText
            v-model="search"
            placeholder="Поиск клуба..."
            @input="onSearchInput"
          />
        </IconField>
        <Button label="Добавить клуб" icon="pi pi-plus" @click="openCreate" />
      </div>
    </div>

    <DataTable
      :value="clubsStore.initialLoading ? loadingRows : clubsStore.clubs"
      lazy
      paginator
      :rows="clubsStore.pageSize"
      :total-records="clubsStore.totalCount"
      :first="(clubsStore.page - 1) * clubsStore.pageSize"
      data-key="id"
      striped-rows
      @page="onPage"
    >
      <template #empty>
        <div v-if="!clubsStore.initialLoading" class="clubs__empty">
          <i class="pi pi-inbox" />
          <p>Клубы не найдены.</p>
          <Button
            label="Добавить клуб"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Логотип" style="width: 72px">
        <template #body="{ data }">
          <Skeleton
            v-if="clubsStore.initialLoading"
            shape="circle"
            size="40px"
          />
          <img
            v-else-if="data.image_path"
            :src="resolveFileUrl(data.image_path)"
            alt="logo"
            class="clubs__logo-cell"
          />
          <div v-else class="clubs__logo-placeholder">
            <i class="pi pi-image" />
          </div>
        </template>
      </Column>

      <Column header="Название">
        <template #body="{ data }">
          <Skeleton v-if="clubsStore.initialLoading" width="70%" />
          <template v-else>{{ pickClubName(data) }}</template>
        </template>
      </Column>

      <Column header="Краткое название">
        <template #body="{ data }">
          <Skeleton v-if="clubsStore.initialLoading" width="60%" />
          <template v-else>
            {{
              pickLocalized(
                data.short_name_ru,
                data.short_name_tm,
                data.short_name_en,
              )
            }}
          </template>
        </template>
      </Column>

      <Column header="Расположение">
        <template #body="{ data }">
          <Skeleton v-if="clubsStore.initialLoading" width="70%" />
          <template v-else>
            {{
              pickLocalized(data.address_ru, data.address_tm, data.address_en)
            }}
          </template>
        </template>
      </Column>

      <Column header="Год основания">
        <template #body="{ data }">
          <Skeleton v-if="clubsStore.initialLoading" width="40%" />
          <template v-else>{{ data.year_founded || "—" }}</template>
        </template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <Skeleton
            v-if="clubsStore.initialLoading"
            width="80px"
            height="2rem"
          />
          <div v-else class="clubs__actions">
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
              disabled
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

    <AppModal v-model:visible="showForm" :header="modalHeader">
      <ClubForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :club="editing"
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
@use "../styles/clubs.scss";
</style>
