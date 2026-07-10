import { http } from "@/shared/api/http";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type {
  AddCategoryPayload,
  AddCoachPayload,
  AddPlayerPayload,
  DropdownParams,
  NationalCoach,
  NationalFilters,
  NationalPlayer,
  NTCategory,
  PersonalDDL,
  UpdateCategoryPayload,
  UpdateCoachPayload,
  UpdatePlayerPayload,
} from "../types";

const E = ENDPOINTS.nationalTeam;

/**
 * Milli takım API'si. get-all uçları diziyi doğrudan döner (ListResponse değil),
 * bu yüzden createCrudApi kullanılmaz; çağrılar query param tabanlıdır.
 */
export const nationalTeamApi = {
  /* ---------------------------------------------------------------- players */
  // gender'ı ayrıca sortByGender olarak da gönder (backend bu param ile sıralar).
  getPlayers: (params: NationalFilters) =>
    http.get<NationalPlayer[]>(E.players, {
      params: { ...params, sortByGender: params.gender },
    }),

  addPlayer: (body: AddPlayerPayload) => http.post(E.addPlayer, body),

  updatePlayer: (body: UpdatePlayerPayload) => http.put(E.updatePlayer, body),

  removePlayer: (id: number) => http.delete(E.deletePlayer, { params: { id } }),

  playersDropdown: (params: DropdownParams) =>
    http.get<PersonalDDL[]>(E.playersDropdown, { params }),

  /* ---------------------------------------------------------------- coaches */
  getCoaches: (params: NationalFilters) =>
    http.get<NationalCoach[]>(E.coaches, { params }),

  addCoach: (body: AddCoachPayload) => http.post(E.addCoach, body),

  updateCoach: (body: UpdateCoachPayload) => http.put(E.updateCoach, body),

  removeCoach: (id: number) => http.delete(E.deleteCoach, { params: { id } }),

  coachesDropdown: (params: DropdownParams) =>
    http.get<PersonalDDL[]>(E.coachesDropdown, { params }),

  /* -------------------------------------------------------------- categories */
  getCategories: () => http.get<NTCategory[]>(E.categories),

  addCategory: (body: AddCategoryPayload) => http.post(E.addCategory, body),

  updateCategory: (body: UpdateCategoryPayload) =>
    http.put(E.updateCategory, body),

  removeCategory: (id: number) =>
    http.delete(E.deleteCategory, { params: { id } }),
};
