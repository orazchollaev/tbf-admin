import { useConfirm } from "primevue/useconfirm";

export interface ConfirmDeleteOptions {
  /** Onay penceresi başlığı, örn "Удаление клуба". */
  header: string;
  /** Onay mesajı (genelde kayıt adını içerir). */
  message: string;
  /** Onaylanınca çalışır (silme + toast). */
  onAccept: () => void | Promise<void>;
}

/**
 * Standart "sil onayı" sarmalayıcı (PrimeVue useConfirm). Tüm liste sayfaları
 * aynı danger görünümü ve RU label'larını kullanır.
 */
export function useConfirmDelete() {
  const confirm = useConfirm();

  function confirmDelete(opts: ConfirmDeleteOptions): void {
    confirm.require({
      header: opts.header,
      message: opts.message,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Удалить",
      rejectLabel: "Отмена",
      acceptProps: { severity: "danger" },
      accept: opts.onAccept,
    });
  }

  return { confirmDelete };
}
