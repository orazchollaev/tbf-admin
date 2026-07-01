import { computed, ref, useTemplateRef, type Ref } from "vue";

/** Liste sayfasındaki form bileşeninin dışarı açtığı yüzey. */
export interface CrudFormInstance {
  submit: () => void;
  submitting: boolean;
}

export interface CrudListOptions {
  /** "Создать" modal başlığı. */
  createLabel: string;
  /** "Редактировать" modal başlığı. */
  editLabel: string;
  /** Geçerli sayfayı yeniden yükler (kaydetme sonrası) — store.fetchX. */
  reload: () => void | Promise<void>;
  /** Aramayı uygular (sayfa 1'e döner) — store.searchX. */
  onSearch: (search?: string) => void | Promise<void>;
  /** Arama debounce süresi (ms). */
  debounceMs?: number;
  /** Şablondaki form bileşeni ref anahtarı. Aynı sayfada birden fazla useCrudList varsa benzersiz olmalı. */
  refKey?: string;
}

/**
 * Liste sayfası orkestrasyonu: modal aç/kapat, oluştur/düzenle, form submit,
 * kaydetme sonrası yenileme ve debounce'lu arama. UI (DataTable kolonları)
 * entity'ye özgü kaldığı için sayfada kalır; tekrarlayan logic burada.
 *
 * Şablonda form bileşenine ref="formRef" verilmeli.
 */
export function useCrudList<T>(options: CrudListOptions) {
  const showForm = ref(false);
  const editing = ref<T | null>(null) as Ref<T | null>;
  const formRef = useTemplateRef<CrudFormInstance>(options.refKey ?? "formRef");

  const modalHeader = computed(() =>
    editing.value ? options.editLabel : options.createLabel,
  );

  function openCreate(): void {
    editing.value = null;
    showForm.value = true;
  }

  function openEdit(item: T): void {
    editing.value = item;
    showForm.value = true;
  }

  function submitForm(): void {
    formRef.value?.submit();
  }

  function onSaved(): void {
    showForm.value = false;
    options.reload();
  }

  // Arama — yazarken debounce ile sunucuya search query gönderir (sayfa 1).
  const search = ref("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  function onSearchInput(): void {
    clearTimeout(timer);
    timer = setTimeout(() => {
      options.onSearch(search.value.trim() || undefined);
    }, options.debounceMs ?? 350);
  }

  return {
    showForm,
    editing,
    formRef,
    modalHeader,
    openCreate,
    openEdit,
    submitForm,
    onSaved,
    search,
    onSearchInput,
  };
}
