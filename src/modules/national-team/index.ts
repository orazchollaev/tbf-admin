/**
 * Milli takım modülünün public API'si (barrel).
 */
export { default as routes } from "./routes";
export { useNationalTeamStore } from "./store/national-team.store";
export { nationalTeamApi } from "./api/national-team.api";
export type {
  NationalPlayer,
  NationalCoach,
  NationalFilters,
  NtFormat,
  NtType,
  NtGender,
  NtComposition,
} from "./types";
