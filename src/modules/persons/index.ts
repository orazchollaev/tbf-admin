/**
 * Persons modülünün public API'si (barrel).
 */
export { default as routes } from "./routes";
export { usePersonsStore } from "./store/persons.store";
export { personsApi } from "./api/persons.api";
export type {
  Person,
  PersonFormModel,
  PersonRole,
  Gender,
  Lang,
  Localized,
} from "./types";
