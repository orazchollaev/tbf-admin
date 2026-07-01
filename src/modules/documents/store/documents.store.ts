import { defineStore } from "pinia";
import { ref } from "vue";
import { documentsApi } from "../api/documents.api";
import type { Document } from "../types";

export const useDocumentsStore = defineStore("documents", () => {
  const documents = ref<Document[]>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const category = ref<number | null>(1);

  async function fetchDocuments(): Promise<void> {
    loading.value = true;
    try {
      const res = await documentsApi.getAll({
        category: category.value ?? undefined,
      });
      documents.value = res.data ?? [];
    } finally {
      loading.value = false;
      loaded.value = true;
    }
  }

  function setCategory(id: number): Promise<void> {
    category.value = id;
    return fetchDocuments();
  }

  async function removeDocument(id: number): Promise<void> {
    await documentsApi.remove(id);
    await fetchDocuments();
  }

  return {
    documents,
    loading,
    loaded,
    category,
    fetchDocuments,
    setCategory,
    removeDocument,
  };
});
