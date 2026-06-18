<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import DataTable, { type DataTablePageEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import Select from "primevue/select";
import Skeleton from "primevue/skeleton";
import InputText from "primevue/inputtext";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useTournamentsStore } from "../store/tournaments.store";
import { pickName } from "../mappers";
import { tournamentLogoSrc, formatDateRange } from "../utils/display";
import { STATUS_OPTIONS, GAME_TYPE_OPTIONS, type Tournament } from "../types";

const router = useRouter();
const store = useTournamentsStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const loadingRows = computed(() => skeletonRows(store.pageSize));

// Liste orkestrasyonu (arama burada; ekleme/düzenleme ayrı sayfalarda).
const { search, onSearchInput } = useCrudList<Tournament>({
  createLabel: "",
  editLabel: "",
  reload: store.fetchTournaments,
  onSearch: store.searchTournaments,
});

const statusFilter = ref<string | null>(null);
const gameTypeFilter = ref<string | null>(null);
const seasonFilter = ref<string | null>(null);

// Sezon seçenekleri yüklü turnuvalardan türetilir (demo için yeterli).
const seasonOptions = computed(() =>
  [...new Set(store.tournaments.map((t) => t.season))]
    .sort()
    .reverse()
    .map((s) => ({ label: s, value: s })),
);

function applyFilters(): void {
  store.setTournamentsFilters({
    status: statusFilter.value ?? "",
    game_type: gameTypeFilter.value ?? "",
    season: seasonFilter.value ?? "",
  });
}

onMounted(() => {
  store.fetchTournaments();
});

function onPage(event: DataTablePageEvent): void {
  store.setTournamentsPage(event.page + 1);
}

function statusMeta(value: string) {
  return STATUS_OPTIONS.find((s) => s.value === value);
}
function gameTypeLabel(value: string): string {
  return GAME_TYPE_OPTIONS.find((g) => g.value === value)?.label ?? value;
}

function goCreate(): void {
  router.push({ name: "tournament-create" });
}
function goDetail(id: number): void {
  router.push({ name: "tournament-detail", params: { id } });
}

function onDelete(t: Tournament): void {
  confirmDelete({
    header: "Удаление турнира",
    message: `Удалить «${pickName(t.name)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await store.removeTournament(t.id);
        notify.success("Турнир удалён.");
      } catch {
        notify.error("Не удалось удалить турнир.");
      }
    },
  });
}
</script>

<template>
  <section class="tournaments">
    <div class="tournaments__header">
      <h2 class="tournaments__title">Турниры</h2>
      <Button label="Добавить турнир" icon="pi pi-plus" @click="goCreate" />
    </div>

    <div class="tournaments__filters">
      <IconField class="tournaments__search">
        <InputIcon class="pi pi-search" />
        <InputText
          v-model="search"
          placeholder="Поиск турнира..."
          @input="onSearchInput"
        />
      </IconField>

      <Select
        v-model="statusFilter"
        :options="STATUS_OPTIONS"
        option-label="label"
        option-value="value"
        placeholder="Статус"
        show-clear
        class="tournaments__filter"
        @change="applyFilters"
      />
      <Select
        v-model="gameTypeFilter"
        :options="GAME_TYPE_OPTIONS"
        option-label="label"
        option-value="value"
        placeholder="Тип игры"
        show-clear
        class="tournaments__filter"
        @change="applyFilters"
      />
      <Select
        v-model="seasonFilter"
        :options="seasonOptions"
        option-label="label"
        option-value="value"
        placeholder="Сезон"
        show-clear
        class="tournaments__filter"
        @change="applyFilters"
      />
    </div>

    <DataTable
      :value="store.initialLoading ? loadingRows : store.tournaments"
      lazy
      paginator
      :rows="store.pageSize"
      :total-records="store.totalCount"
      :first="(store.page - 1) * store.pageSize"
      data-key="id"
      striped-rows
      class="tournaments__table"
      @page="onPage"
      @row-click="(e) => !store.initialLoading && goDetail(e.data.id)"
    >
      <template #empty>
        <div v-if="!store.initialLoading" class="tournaments__empty">
          <i class="pi pi-trophy" />
          <p>Турниры не найдены.</p>
          <Button
            label="Добавить турнир"
            icon="pi pi-plus"
            size="small"
            @click="goCreate"
          />
        </div>
      </template>

      <Column header="Турнир">
        <template #body="{ data }">
          <Skeleton v-if="store.initialLoading" width="60%" />
          <div v-else class="tournaments__name-cell">
            <div class="tournaments__logo">
              <img
                v-if="tournamentLogoSrc(data.image_path)"
                :src="tournamentLogoSrc(data.image_path)"
                alt=""
              />
              <i v-else class="pi pi-trophy" />
            </div>
            <span>{{ pickName(data.name) }}</span>
          </div>
        </template>
      </Column>

      <Column header="Сезон" style="width: 90px">
        <template #body="{ data }">
          <Skeleton v-if="store.initialLoading" width="50%" />
          <template v-else>{{ data.season }}</template>
        </template>
      </Column>

      <Column header="Тип" style="width: 90px">
        <template #body="{ data }">
          <Skeleton v-if="store.initialLoading" width="50%" />
          <template v-else>{{ gameTypeLabel(data.game_type) }}</template>
        </template>
      </Column>

      <Column header="Даты">
        <template #body="{ data }">
          <Skeleton v-if="store.initialLoading" width="70%" />
          <template v-else>{{
            formatDateRange(data.start_date, data.end_date)
          }}</template>
        </template>
      </Column>

      <Column header="Статус" style="width: 130px">
        <template #body="{ data }">
          <Skeleton v-if="store.initialLoading" width="60%" />
          <Tag
            v-else
            :value="statusMeta(data.status)?.label"
            :severity="statusMeta(data.status)?.severity"
          />
        </template>
      </Column>

      <Column header="" style="width: 110px">
        <template #body="{ data }">
          <Skeleton v-if="store.initialLoading" width="80px" height="2rem" />
          <div v-else class="tournaments__actions">
            <Button
              icon="pi pi-arrow-up-right"
              severity="secondary"
              text
              rounded
              aria-label="Открыть"
              @click.stop="goDetail(data.id)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              aria-label="Удалить"
              @click.stop="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
