/** Partnerler (ana sayfa) modülüne özgü tipler. */

import type { Localized } from "@/shared/types/lang";

export type { Lang, Localized } from "@/shared/types/lang";
export { emptyLocalized } from "@/shared/utils/localized";

/**
 * API gövdesi (snake_case, dil eki: tm/ru/en). add-partner & update-partner
 * bunu gönderir.
 */
export interface PartnerPayload {
  name_tm: string;
  name_ru: string;
  name_en: string;
  website_link: string;
  logo_path: string;
}

/** Sunucudan dönen partner (id'li). */
export interface PartnerItem extends PartnerPayload {
  id: number;
}

/** Partner ekleme/düzenleme formunun reaktif modeli (camelCase, dil eki: tk). */
export interface PartnerFormModel {
  name: Localized; // en az 1 dil zorunlu
  websiteLink: string;
  logoPath: string | null; // yüklenen logonun sunucu yolu (zorunlu)
}
