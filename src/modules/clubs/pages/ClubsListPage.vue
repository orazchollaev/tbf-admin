<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useConfirm } from "primevue/useconfirm";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { useNotify } from "@/shared/composables/useNotify";
import { useClubsStore } from "../store/clubs.store";
import { pickClubName, pickLocalized } from "../mappers";
import ClubForm from "../components/ClubForm.vue";
import type { Club } from "../types";

const clubsStore = useClubsStore();
const notify = useNotify();
const confirm = useConfirm();

const showForm = ref(false);
const editing = ref<Club | null>(null);
const formRef = useTemplateRef<InstanceType<typeof ClubForm>>("formRef");

const modalHeader = computed(() =>
  editing.value ? "Редактировать клуб" : "Добавить клуб",
);

onMounted(() => {
  clubsStore.fetchClubs();
});

// Arama — yazarken debounce ile sunucuya search query gönderir.
const search = ref("");
let searchTimer: ReturnType<typeof setTimeout> | undefined;
function onSearchInput(): void {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    clubsStore.fetchClubs(search.value.trim() || undefined);
  }, 350);
}

function openCreate(): void {
  editing.value = null;
  showForm.value = true;
}

function openEdit(club: Club): void {
  editing.value = club;
  showForm.value = true;
}

function submitForm(): void {
  formRef.value?.submit();
}

function onSaved(): void {
  showForm.value = false;
  clubsStore.fetchClubs();
}

function confirmDelete(club: Club): void {
  confirm.require({
    header: "Удаление клуба",
    message: `Удалить «${pickClubName(club)}»? Действие необратимо.`,
    icon: "pi pi-exclamation-triangle",
    acceptLabel: "Удалить",
    rejectLabel: "Отмена",
    acceptProps: { severity: "danger" },
    accept: async () => {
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
      :value="clubsStore.clubs"
      :loading="clubsStore.loading"
      paginator
      :rows="10"
      data-key="id"
      striped-rows
    >
      <template #empty>
        <div v-if="!clubsStore.loading" class="clubs__empty">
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
          <img
            v-if="data.image_path"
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
        <template #body="{ data }">{{ pickClubName(data) }}</template>
      </Column>

      <Column header="Краткое название">
        <template #body="{ data }">
          {{
            pickLocalized(
              data.short_name_ru,
              data.short_name_tm,
              data.short_name_en,
            )
          }}
        </template>
      </Column>

      <Column header="Расположение">
        <template #body="{ data }">
          {{ pickLocalized(data.address_ru, data.address_tm, data.address_en) }}
        </template>
      </Column>

      <Column header="Год основания">
        <template #body="{ data }">{{ data.year_founded || "—" }}</template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <div class="clubs__actions">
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
              @click="confirmDelete(data)"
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
