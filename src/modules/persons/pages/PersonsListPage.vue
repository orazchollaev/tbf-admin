<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useConfirm } from "primevue/useconfirm";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { useNotify } from "@/shared/composables/useNotify";
import { usePersonsStore } from "../store/persons.store";
import { genderLabel, pickLocalized, roleLabel } from "../mappers";
import PersonForm from "../components/PersonForm.vue";
import type { Person } from "../types";

const personsStore = usePersonsStore();
const notify = useNotify();
const confirm = useConfirm();

const showForm = ref(false);
const editing = ref<Person | null>(null);
const formRef = useTemplateRef<InstanceType<typeof PersonForm>>("formRef");

const modalHeader = computed(() =>
  editing.value ? "Редактировать персону" : "Добавить персону",
);

onMounted(() => {
  personsStore.fetchPersons();
});

function openCreate(): void {
  editing.value = null;
  showForm.value = true;
}

function openEdit(person: Person): void {
  editing.value = person;
  showForm.value = true;
}

function submitForm(): void {
  formRef.value?.submit();
}

function onSaved(): void {
  showForm.value = false;
  personsStore.fetchPersons();
}

function confirmDelete(person: Person): void {
  confirm.require({
    header: "Удаление персоны",
    message: `Удалить «${pickLocalized(person.surname)} ${pickLocalized(person.name)}»? Действие необратимо.`,
    icon: "pi pi-exclamation-triangle",
    acceptLabel: "Удалить",
    rejectLabel: "Отмена",
    acceptProps: { severity: "danger" },
    accept: () => {
      personsStore.removePerson(person.id);
      notify.success("Персона удалена.");
    },
  });
}
</script>

<template>
  <section class="persons">
    <div class="persons__header">
      <h2 class="persons__title">Персоны</h2>
      <Button label="Добавить персону" icon="pi pi-plus" @click="openCreate" />
    </div>

    <DataTable
      :value="personsStore.persons"
      :loading="personsStore.loading"
      paginator
      :rows="10"
      data-key="id"
      striped-rows
      scrollable
    >
      <template #empty>
        <div v-if="!personsStore.loading" class="persons__empty">
          <i class="pi pi-inbox" />
          <p>Персоны не найдены.</p>
          <Button
            label="Добавить персону"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Фото" style="width: 64px">
        <template #body="{ data }">
          <img
            v-if="data.photoPath"
            :src="resolveFileUrl(data.photoPath)"
            alt="photo"
            class="persons__photo-cell"
          />
          <div v-else class="persons__photo-placeholder">
            <i class="pi pi-user" />
          </div>
        </template>
      </Column>

      <Column header="Имя">
        <template #body="{ data }">{{ pickLocalized(data.name) }}</template>
      </Column>

      <Column header="Фамилия">
        <template #body="{ data }">{{ pickLocalized(data.surname) }}</template>
      </Column>

      <Column header="Отчество">
        <template #body="{ data }">{{
          pickLocalized(data.patronymic)
        }}</template>
      </Column>

      <Column header="Дата рождения">
        <template #body="{ data }">{{ data.birthDate ?? "—" }}</template>
      </Column>

      <Column header="Пол">
        <template #body="{ data }">{{ genderLabel(data.gender) }}</template>
      </Column>

      <Column header="Клуб">
        <template #body="{ data }">{{ data.clubName ?? "—" }}</template>
      </Column>

      <Column header="Роли">
        <template #body="{ data }">
          <div class="persons__roles">
            <Tag
              v-for="role in data.roles"
              :key="role"
              :value="roleLabel(role)"
              severity="info"
            />
          </div>
        </template>
      </Column>

      <Column header="Соревнования">
        <template #body="{ data }">
          {{ data.competitions?.length ? data.competitions.join(", ") : "—" }}
        </template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <div class="persons__actions">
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
      <PersonForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :person="editing"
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
@use "../styles/persons.scss";
</style>
