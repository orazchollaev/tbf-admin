import { useToast } from "primevue/usetoast";

/**
 * Global bildirim (toast) yardımcısı — PrimeVue ToastService sarmalayıcısı.
 * Tutarlı başarı/hata/uyarı/bilgi mesajları için her yerde bunu kullan.
 *
 * Not: <Toast /> bileşeni App.vue'da bir kez render edilir, ToastService
 * primevue.ts'de kaydedilir.
 *
 * Kullanım:
 *   const notify = useNotify()
 *   notify.success('Giriş başarılı')
 *   notify.error('Bir hata oluştu', 'Hata')
 */
export function useNotify() {
  const toast = useToast();
  const life = 3000;

  return {
    success(detail: string, summary = "Успешно") {
      toast.add({ severity: "success", summary, detail, life });
    },
    error(detail: string, summary = "Ошибка") {
      toast.add({ severity: "error", summary, detail, life });
    },
    warn(detail: string, summary = "Внимание") {
      toast.add({ severity: "warn", summary, detail, life });
    },
    info(detail: string, summary = "Информация") {
      toast.add({ severity: "info", summary, detail, life });
    },
  };
}
