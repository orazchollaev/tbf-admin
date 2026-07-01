<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import DataTable, { type DataTablePageEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Tag from "primevue/tag";
import TabMenu from "primevue/tabmenu";
import { resolveFileUrl } from "@/shared/api";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useNewsStore } from "../store/news.store";
import { getCategoryLabel, getStatusLabel, NEWS_CATEGORY_TABS } from "../types";
import type { NewsItem } from "../types";

const router = useRouter();
const newsStore = useNewsStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const loadingRows = computed(() => skeletonRows(newsStore.pageSize));

const tabItems = NEWS_CATEGORY_TABS.map((c) => ({ label: c.label, id: c.id }));
const activeTab = computed(() =>
  tabItems.findIndex((t) => t.id === newsStore.category),
);

function onTabChange(event: { index: number }): void {
  const tab = tabItems[event.index];
  if (tab) newsStore.setCategory(tab.id);
}

function onPage(event: DataTablePageEvent): void {
  newsStore.setPage(event.page + 1);
}

function statusSeverity(
  status: number | null,
): "success" | "warn" | "secondary" {
  if (status === 1) return "success";
  if (status === 2) return "warn";
  return "secondary";
}

function onEdit(item: NewsItem): void {
  router.push({ name: "news-edit", params: { id: item.id } });
}

function onDelete(item: NewsItem): void {
  confirmDelete({
    header: "Удаление новости",
    message: `Удалить «${item.title_ru || item.title_tm}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await newsStore.remove(item.id);
        notify.success("Новость удалена.");
      } catch {
        notify.error("Не удалось удалить новость.");
      }
    },
  });
}

onMounted(() => newsStore.load());
</script>

<template>
  <section class="news-list">
    <div class="news-list__header">
      <h2 class="news-list__title">Новости</h2>
      <div class="news-list__toolbar">
        <Button
          label="Добавить новость"
          icon="pi pi-plus"
          @click="router.push({ name: 'news-create' })"
        />
      </div>
    </div>

    <TabMenu
      :model="tabItems"
      :active-index="activeTab"
      @tab-change="onTabChange"
    />

    <DataTable
      :value="
        newsStore.loaded && !newsStore.loading ? newsStore.items : loadingRows
      "
      lazy
      paginator
      :rows="newsStore.pageSize"
      :total-records="newsStore.totalCount"
      :first="(newsStore.page - 1) * newsStore.pageSize"
      data-key="id"
      striped-rows
      @page="onPage"
    >
      <template #empty>
        <div v-if="!newsStore.loading" class="news-list__empty">
          <i class="pi pi-inbox" />
          <p>Новости не найдены.</p>
          <Button
            label="Добавить новость"
            icon="pi pi-plus"
            size="small"
            @click="router.push({ name: 'news-create' })"
          />
        </div>
      </template>

      <Column header="Фото" style="width: 76px">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="56px" height="40px" />
          <img
            v-else-if="data.image_path"
            :src="resolveFileUrl(data.image_path)"
            alt="thumb"
            class="news-list__thumb"
          />
          <div v-else class="news-list__thumb-placeholder">
            <i class="pi pi-image" />
          </div>
        </template>
      </Column>

      <Column header="Заголовок">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="80%" height="1rem" />
          <Skeleton
            v-if="newsStore.loading"
            width="60%"
            height="0.8rem"
            style="margin-top: 4px"
          />
          <template v-else>
            <div class="news-list__headline">
              {{ data.title_ru || data.title_tm || "—" }}
            </div>
            <div class="news-list__brief">
              {{ data.brief_des_ru || data.brief_des_tm || "" }}
            </div>
          </template>
        </template>
      </Column>

      <Column header="Категория" style="width: 140px">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="80px" />
          <Tag
            v-else
            severity="info"
            :value="getCategoryLabel(data.category)"
          />
        </template>
      </Column>

      <Column header="Дата" style="width: 110px">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="80px" />
          <template v-else>{{
            data.date ? data.date.slice(0, 10) : "—"
          }}</template>
        </template>
      </Column>

      <Column header="Статус" style="width: 130px">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="90px" />
          <Tag
            v-else
            :severity="statusSeverity(data.status)"
            :value="getStatusLabel(data.status)"
          />
        </template>
      </Column>

      <Column header="Просм." style="width: 80px">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="40px" />
          <template v-else>{{ data.view_count ?? 0 }}</template>
        </template>
      </Column>

      <Column header="Действия" style="width: 110px">
        <template #body="{ data }">
          <Skeleton v-if="newsStore.loading" width="80px" height="2rem" />
          <div v-else class="news-list__actions">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              aria-label="Редактировать"
              @click="onEdit(data)"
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
  </section>
</template>

<style scoped lang="scss">
@use "../styles/news.scss";
</style>
