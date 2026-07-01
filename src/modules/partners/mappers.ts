import { makeLocalized, pickLocalized } from "@/shared/utils/localized";
import type { PartnerItem, PartnerPayload, PartnerFormModel } from "./types";
import { emptyLocalized } from "./types";

// Liste sayfası ortak helper'ı buradan içe aktarır (geri uyumluluk).
export { pickLocalized } from "@/shared/utils/localized";

/**
 * Form modeli ile API gövdesi arasındaki dönüşümler.
 * Dikkat: frontend dil eki "tk" iken API "tm" kullanır.
 */

/** Form modelini API gövdesine çevirir (add/update için). */
export function toPartnerPayload(m: PartnerFormModel): PartnerPayload {
  return {
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    website_link: m.websiteLink.trim(),
    logo_path: m.logoPath ?? "",
  };
}

/** Sunucu partnerini form modeline çevirir (düzenleme için). */
export function toFormModel(p: PartnerItem): PartnerFormModel {
  return {
    name: makeLocalized(p.name_tm, p.name_ru, p.name_en),
    websiteLink: p.website_link ?? "",
    logoPath: p.logo_path || null,
  };
}

/** Partner adından gösterilecek değeri seç (ru → tm → en). */
export function pickPartnerName(p: PartnerItem): string {
  return pickLocalized(p.name_ru, p.name_tm, p.name_en);
}

/** Boş form modeli (yeni kayıt). */
export function emptyFormModel(): PartnerFormModel {
  return {
    name: emptyLocalized(),
    websiteLink: "",
    logoPath: null,
  };
}
