import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { calendarApi } from "../api/calendar.api";
import type { EventItem } from "../types";

/**
 * Etkinlik takvimi store'u. get-all-events yanıtı {events, total_count}
 * biçiminde olduğu için (standart {data} değil) useListResource yerine elle
 * yazılmış sayfalama kullanır — media store ile aynı desen.
 */
export const useCalendarStore = defineStore("calendar", () => {
  const events = ref<EventItem[]>([]);
  const totalCount = ref(0);
  const loading = ref(false);
  const loaded = ref(false);
  const page = ref(1);
  const pageSize = ref(10);

  const initialLoading = computed(() => loading.value && !loaded.value);

  async function fetchEvents(): Promise<void> {
    loading.value = true;
    try {
      const res = await calendarApi.getAll({
        limit: pageSize.value,
        page: page.value,
      });
      events.value = res.data.events ?? [];
      totalCount.value = res.data.total_count ?? 0;
    } finally {
      loading.value = false;
      loaded.value = true;
    }
  }

  function setPage(p: number): Promise<void> {
    page.value = p;
    return fetchEvents();
  }

  async function removeEvent(id: number): Promise<void> {
    await calendarApi.remove(id);
    if (events.value.length === 1 && page.value > 1) page.value -= 1;
    await fetchEvents();
  }

  return {
    events,
    totalCount,
    loading,
    initialLoading,
    page,
    pageSize,
    fetchEvents,
    setPage,
    removeEvent,
  };
});
