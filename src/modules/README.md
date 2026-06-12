# Modüller (Feature Modules)

Her özellik kendi klasöründe izole yaşar. Yeni bir özellik eklemek = yeni bir
klasör eklemek. Router ve store'a elle dokunmaya gerek yoktur.

## Bir modülün anatomisi

```
modules/<feature>/
├─ api/                   # <feature>.api.ts — modülün HTTP çağrıları
├─ components/            # sadece bu modülde kullanılan bileşenler
├─ pages/                 # route'a bağlanan sayfa bileşenleri
├─ styles/                # modüle özgü .scss dosyaları
├─ store/                 # <feature>.store.ts (Pinia setup-store)
├─ types.ts               # modüle özgü TypeScript tipleri
├─ routes.ts              # default export: RouteRecordRaw[]  ← router otomatik bulur
└─ index.ts              # modülün public API barrel'ı
```

## Yeni modül nasıl eklenir

1. `modules/<feature>/` klasörünü oluştur.
2. İçine `routes.ts` ekle ve `RouteRecordRaw[]` default export et:

   ```ts
   import type { RouteRecordRaw } from "vue-router";

   const routes: RouteRecordRaw[] = [
     {
       path: "/<feature>",
       name: "<feature>",
       component: () => import("./pages/<Feature>Page.vue"),
       meta: { title: "<Başlık>", layout: "default" },
     },
   ];

   export default routes;
   ```

3. Bitti. `router/index.ts` içindeki `import.meta.glob('../modules/*/routes.ts')`
   route'u otomatik toplar.

## Kurallar

- Modüller arası **paylaşılan** kod `src/shared/` altına konur (components,
  composables, utils, types). Bir modül başka bir modülün iç dosyalarına değil,
  yalnızca onun `index.ts` barrel'ına bağımlı olmalıdır.
- Sayfaların `meta.layout` değeri layout'u belirler (`default` | `blank`),
  bkz. `src/App.vue`. Korunması gereken route'lar `meta.requiresAuth: true` ekler
  (guard `src/router/index.ts`'de).
- Global SCSS değişken/mixinlerine `@use '@/assets/styles/variables' as *`
  ile erişilir.

## API çağrıları (kural)

Her modül HTTP çağrılarını `modules/<feature>/api/<feature>.api.ts` içinde toplar.
Bu dosya global axios instance'ını `@/shared/api`'den içe aktarır; baseURL
`.env`'deki `VITE_API_BASE_URL`'den gelir, token ve 401 yönlendirmesi
interceptor'larda otomatik yönetilir. **Bileşen veya store doğrudan `axios`
çağırmaz — her zaman modülün api dosyası üzerinden gider.**

```ts
// modules/<feature>/api/<feature>.api.ts
import { http } from "@/shared/api";

export const featureApi = {
  list: () => http.get("/admin/<feature>"),
};
```

## Bildirimler (toast)

Başarı/hata bildirimleri global toast ile gösterilir:

```ts
import { useNotify } from "@/shared/composables/useNotify";
const notify = useNotify();
notify.success("Kaydedildi");
notify.error("İşlem başarısız");
```

`<Toast />` `src/App.vue`'da bir kez render edilir; ToastService
`src/plugins/primevue.ts`'de kayıtlıdır.

Referans olarak `auth` (api + store + toast) ve `dashboard` modüllerine bakın.
