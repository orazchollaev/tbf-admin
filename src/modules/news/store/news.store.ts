import { defineStore } from "pinia";
import { ref } from "vue";
import { newsApi } from "../api/news.api";
import type { NewsItem } from "../types";

export const useNewsStore = defineStore("news", () => {
  const items = ref<NewsItem[]>([]);
  const totalCount = ref(0);
  const loading = ref(false);
  const loaded = ref(false);
  const page = ref(1);
  const pageSize = ref(10);
  const category = ref(0);

  async function load(): Promise<void> {
    loading.value = true;
    try {
      const res = await newsApi.getAll({
        limit: pageSize.value,
        page: page.value,
        category: category.value,
      });
      items.value = res.data.news ?? [];
      totalCount.value = res.data.total_count ?? 0;
    } finally {
      loading.value = false;
      loaded.value = true;
    }
  }

  function setPage(p: number): Promise<void> {
    page.value = p;
    return load();
  }

  function setCategory(c: number): Promise<void> {
    category.value = c;
    page.value = 1;
    return load();
  }

  async function remove(id: number): Promise<void> {
    await newsApi.remove(id);
    if (items.value.length === 1 && page.value > 1) page.value -= 1;
    await load();
  }

  return {
    items,
    totalCount,
    loading,
    loaded,
    page,
    pageSize,
    category,
    load,
    setPage,
    setCategory,
    remove,
  };
});
