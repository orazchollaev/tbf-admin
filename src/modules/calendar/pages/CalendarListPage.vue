<script setup lang="ts">
import { computed, onMounted } from "vue";
import DataTable, { type DataTablePageEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import AppModal from "@/shared/components/AppModal.vue";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useCalendarStore } from "../store/calendar.store";
import { findEventCategory } from "../constants";
import { pickEventTitle, pickEventLocation, pickLocalized } from "../mappers";
import EventForm from "../components/EventForm.vue";
import type { EventItem } from "../types";

const calendarStore = useCalendarStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

// Yükleme sırasında gerçek veri yerine bağlanan shimmer placeholder satırları.
const loadingRows = computed(() => skeletonRows(calendarStore.pageSize));

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
} = useCrudList<EventItem>({
  createLabel: "Добавить событие",
  editLabel: "Редактировать событие",
  reload: calendarStore.fetchEvents,
  onSearch: () => {},
});

onMounted(() => {
  calendarStore.fetchEvents();
});

function onPage(event: DataTablePageEvent): void {
  calendarStore.setPage(event.page + 1);
}

function categoryLabel(id?: number | null): string {
  const c = findEventCategory(id);
  return c ? pickLocalized(c.name.ru, c.name.tk, c.name.en) : "—";
}

function categorySeverity(id?: number | null): string {
  return findEventCategory(id)?.severity ?? "secondary";
}

function formatDate(date: string): string {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return d && m && y ? `${d}.${m}.${y}` : date;
}

function formatTime(time: string): string {
  return time ? time.slice(0, 5) : "—";
}

function onDelete(event: EventItem): void {
  confirmDelete({
    header: "Удаление события",
    message: `Удалить «${pickEventTitle(event)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await calendarStore.removeEvent(event.id);
        notify.success("Событие удалено.");
      } catch {
        notify.error("Не удалось удалить событие.");
      }
    },
  });
}
</script>

<template>
  <section class="calendar">
    <div class="calendar__header">
      <h2 class="calendar__title">Календарь событий</h2>
      <div class="calendar__toolbar">
        <Button
          label="Добавить событие"
          icon="pi pi-plus"
          @click="openCreate"
        />
      </div>
    </div>

    <DataTable
      :value="calendarStore.initialLoading ? loadingRows : calendarStore.events"
      lazy
      paginator
      :rows="calendarStore.pageSize"
      :total-records="calendarStore.totalCount"
      :first="(calendarStore.page - 1) * calendarStore.pageSize"
      data-key="id"
      striped-rows
      @page="onPage"
    >
      <template #empty>
        <div v-if="!calendarStore.initialLoading" class="calendar__empty">
          <i class="pi pi-calendar" />
          <p>События не найдены.</p>
          <Button
            label="Добавить событие"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Дата" style="width: 120px">
        <template #body="{ data }">
          <Skeleton v-if="calendarStore.initialLoading" width="60%" />
          <template v-else>{{ formatDate(data.date) }}</template>
        </template>
      </Column>

      <Column header="Время" style="width: 90px">
        <template #body="{ data }">
          <Skeleton v-if="calendarStore.initialLoading" width="50%" />
          <template v-else>{{ formatTime(data.time) }}</template>
        </template>
      </Column>

      <Column header="Название">
        <template #body="{ data }">
          <Skeleton v-if="calendarStore.initialLoading" width="70%" />
          <template v-else>{{ pickEventTitle(data) }}</template>
        </template>
      </Column>

      <Column header="Место">
        <template #body="{ data }">
          <Skeleton v-if="calendarStore.initialLoading" width="60%" />
          <template v-else>{{ pickEventLocation(data) }}</template>
        </template>
      </Column>

      <Column header="Тип" style="width: 140px">
        <template #body="{ data }">
          <Skeleton v-if="calendarStore.initialLoading" width="60%" />
          <Tag
            v-else
            :value="categoryLabel(data.type_id)"
            :severity="categorySeverity(data.type_id)"
          />
        </template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <Skeleton
            v-if="calendarStore.initialLoading"
            width="80px"
            height="2rem"
          />
          <div v-else class="calendar__actions">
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
      <EventForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :event="editing"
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
@use "../styles/calendar.scss";
</style>
