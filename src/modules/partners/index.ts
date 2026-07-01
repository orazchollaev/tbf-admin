/**
 * Partners modülünün public API'si (barrel).
 */
export { default as routes } from "./routes";
export { usePartnersStore } from "./store/partners.store";
export { partnersApi } from "./api/partners.api";
export type {
  PartnerItem,
  PartnerPayload,
  PartnerFormModel,
  Lang,
  Localized,
} from "./types";
