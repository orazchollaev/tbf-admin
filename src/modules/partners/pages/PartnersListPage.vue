<script setup lang="ts">
import { computed, onMounted } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { usePartnersStore } from "../store/partners.store";
import { pickPartnerName } from "../mappers";
import PartnerForm from "../components/PartnerForm.vue";
import type { PartnerItem } from "../types";

const partnersStore = usePartnersStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

// Yükleme sırasında gerçek veri yerine bağlanan shimmer placeholder satırları.
const loadingRows = computed(() => skeletonRows(6));

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
} = useCrudList<PartnerItem>({
  createLabel: "Добавить партнёра",
  editLabel: "Редактировать партнёра",
  reload: partnersStore.fetchPartners,
  onSearch: () => {},
});

onMounted(() => {
  partnersStore.fetchPartners();
});

function onDelete(partner: PartnerItem): void {
  confirmDelete({
    header: "Удаление партнёра",
    message: `Удалить «${pickPartnerName(partner)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await partnersStore.removePartner(partner.id);
        notify.success("Партнёр удалён.");
      } catch {
        notify.error("Не удалось удалить партнёра.");
      }
    },
  });
}
</script>

<template>
  <section class="partners">
    <div class="partners__header">
      <h2 class="partners__title">Партнёры</h2>
      <div class="partners__toolbar">
        <Button
          label="Добавить партнёра"
          icon="pi pi-plus"
          @click="openCreate"
        />
      </div>
    </div>

    <DataTable
      :value="
        partnersStore.initialLoading ? loadingRows : partnersStore.partners
      "
      data-key="id"
      striped-rows
    >
      <template #empty>
        <div v-if="!partnersStore.initialLoading" class="partners__empty">
          <i class="pi pi-briefcase" />
          <p>Партнёры не найдены.</p>
          <Button
            label="Добавить партнёра"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Логотип" style="width: 140px">
        <template #body="{ data }">
          <Skeleton
            v-if="partnersStore.initialLoading"
            width="108px"
            height="40px"
          />
          <img
            v-else-if="data.logo_path"
            :src="resolveFileUrl(data.logo_path)"
            alt="logo"
            class="partners__logo-cell"
          />
          <div v-else class="partners__logo-placeholder">
            <i class="pi pi-image" />
          </div>
        </template>
      </Column>

      <Column header="Название">
        <template #body="{ data }">
          <Skeleton v-if="partnersStore.initialLoading" width="60%" />
          <template v-else>{{ pickPartnerName(data) }}</template>
        </template>
      </Column>

      <Column header="Веб-сайт">
        <template #body="{ data }">
          <Skeleton v-if="partnersStore.initialLoading" width="70%" />
          <a
            v-else-if="data.website_link"
            :href="data.website_link"
            target="_blank"
            rel="noopener noreferrer"
            class="partners__link"
          >
            {{ data.website_link }}
          </a>
          <template v-else>—</template>
        </template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <Skeleton
            v-if="partnersStore.initialLoading"
            width="80px"
            height="2rem"
          />
          <div v-else class="partners__actions">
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
      <PartnerForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :partner="editing"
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
@use "../styles/partners.scss";
</style>
