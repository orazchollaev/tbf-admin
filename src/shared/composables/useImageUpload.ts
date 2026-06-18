import { computed, ref } from "vue";
import type { FileUploadSelectEvent } from "primevue/fileupload";
import { fileApi, resolveFileUrl } from "@/shared/api";
import { useNotify } from "@/shared/composables/useNotify";

export interface ImageUploadMessages {
  uploaded?: string;
  uploadError?: string;
  removed?: string;
  removeError?: string;
}

export interface ImageUploadOptions {
  /** Yükleme bölümü, örn FILE_MENU.team. */
  menu: string;
  /** Dosya türü, örn FILE_TYPE.image. */
  type: string;
  /** Mevcut dosya yolunu okur (reactive model'den). */
  getPath: () => string | null;
  /** Yeni dosya yolunu yazar (reactive model'e). */
  setPath: (path: string | null) => void;
  /** Modüle özgü toast metinleri (logo/foto vb.). */
  messages?: ImageUploadMessages;
}

/**
 * Tek bir resim alanı için yükleme/silme/önizleme mantığı. ClubForm logo ve
 * PersonForm foto akışı birebir aynı olduğu için buraya toplandı.
 *
 * Önizleme: yeni seçilen dosyanın object URL'i öncelikli; yoksa kayıtlı
 * sunucu yolundan resolveFileUrl ile çözülür. Yeni dosya yüklenince eski
 * dosya best-effort silinir.
 */
export function useImageUpload(options: ImageUploadOptions) {
  const notify = useNotify();
  const preview = ref<string | null>(null);
  const uploading = ref(false);
  // FileUpload (basic) seçilen dosya adını kendi iç state'inde tutar; silince
  // bu key'i artırıp bileşeni yeniden mount ederek adı temizliyoruz.
  const inputKey = ref(0);

  const msg = {
    uploaded: "Файл загружен.",
    uploadError: "Не удалось загрузить файл.",
    removed: "Файл удалён.",
    removeError: "Не удалось удалить файл.",
    ...options.messages,
  };

  const src = computed(() => {
    const path = options.getPath();
    return preview.value ?? (path ? resolveFileUrl(path) : null);
  });

  async function onSelect(event: FileUploadSelectEvent): Promise<void> {
    const file = (Array.isArray(event.files) ? event.files[0] : event.files) as
      | File
      | undefined;
    if (!file) return;

    const previous = options.getPath();
    uploading.value = true;
    try {
      const { data } = await fileApi.uploadFile(file, {
        menu: options.menu,
        type: options.type,
      });
      options.setPath(data.file_path);
      if (preview.value) URL.revokeObjectURL(preview.value);
      preview.value = URL.createObjectURL(file);
      // Yeni dosya yüklendiyse eskisini sunucudan temizle (best-effort).
      if (previous) fileApi.deleteFile(previous).catch(() => {});
      notify.success(msg.uploaded);
    } catch {
      notify.error(msg.uploadError);
    } finally {
      uploading.value = false;
    }
  }

  async function remove(): Promise<void> {
    const current = options.getPath();
    if (!current) return;
    try {
      await fileApi.deleteFile(current);
      options.setPath(null);
      if (preview.value) URL.revokeObjectURL(preview.value);
      preview.value = null;
      inputKey.value++;
      notify.info(msg.removed);
    } catch {
      notify.error(msg.removeError);
    }
  }

  return { preview, uploading, inputKey, src, onSelect, remove };
}
