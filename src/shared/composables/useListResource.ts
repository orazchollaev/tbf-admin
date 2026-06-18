import { computed, ref, type Ref } from "vue";
import type { AxiosResponse } from "axios";
import type { GetListParams, ListResponse } from "@/shared/types/api";

export interface ListResourceApi<T> {
  getAll: (params?: GetListParams) => Promise<AxiosResponse<ListResponse<T>>>;
  remove: (id: number) => Promise<unknown>;
}

export interface ListResourceOptions {
  pageSize?: number;
}

export function useListResource<T extends { id: number }>(
  api: ListResourceApi<T>,
  options: ListResourceOptions = {},
) {
  const items = ref<T[]>([]) as Ref<T[]>;
  const totalCount = ref(0);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref<unknown>(null);

  const initialLoading = computed(() => loading.value && !loaded.value);

  const page = ref(1);
  const pageSize = ref(options.pageSize ?? 10);
  const search = ref<string | undefined>(undefined);
  const filters = ref<Record<string, unknown>>({});

  async function load(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const params: GetListParams & Record<string, unknown> = {
        limit: pageSize.value,
        page: page.value,
      };
      if (search.value) params.search = search.value;
      for (const [k, v] of Object.entries(filters.value)) {
        if (v !== undefined && v !== null && v !== "") params[k] = v;
      }
      const res = await api.getAll(params);
      items.value = res.data.data ?? [];
      totalCount.value = res.data.total_count ?? items.value.length;
    } catch (e) {
      error.value = e;
      throw e;
    } finally {
      loading.value = false;
      loaded.value = true;
    }
  }

  function setPage(p: number): Promise<void> {
    page.value = p;
    return load();
  }

  function setSearch(q?: string): Promise<void> {
    search.value = q;
    page.value = 1;
    return load();
  }

  function setFilters(patch: Record<string, unknown>): Promise<void> {
    filters.value = { ...filters.value, ...patch };
    page.value = 1;
    return load();
  }

  async function remove(id: number): Promise<void> {
    await api.remove(id);
    if (items.value.length === 1 && page.value > 1) {
      page.value -= 1;
    }
    await load();
  }

  return {
    items,
    totalCount,
    loading,
    initialLoading,
    error,
    page,
    pageSize,
    search,
    filters,
    load,
    setPage,
    setSearch,
    setFilters,
    remove,
  };
}
