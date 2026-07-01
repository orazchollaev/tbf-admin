import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { partnersApi } from "../api/partners.api";
import type { PartnerItem } from "../types";

/**
 * Partnerler store'u. get-all-partners düz dizi döndürdüğü (sayfasız) için
 * useListResource yerine basit elle yazılmış yükleme kullanır.
 */
export const usePartnersStore = defineStore("partners", () => {
  const partners = ref<PartnerItem[]>([]);
  const loading = ref(false);
  const loaded = ref(false);

  const initialLoading = computed(() => loading.value && !loaded.value);

  async function fetchPartners(): Promise<void> {
    loading.value = true;
    try {
      const res = await partnersApi.getAll();
      partners.value = res.data ?? [];
    } finally {
      loading.value = false;
      loaded.value = true;
    }
  }

  async function removePartner(id: number): Promise<void> {
    await partnersApi.remove(id);
    await fetchPartners();
  }

  return {
    partners,
    loading,
    initialLoading,
    fetchPartners,
    removePartner,
  };
});
