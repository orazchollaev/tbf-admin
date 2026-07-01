import { http } from "@/shared/api/http";
import { createCrudApi } from "@/shared/api/createCrudApi";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { GetListParams, ListResponse } from "@/shared/types/api";
import type { Person, PersonPayload } from "../types";

export interface GetPersonsParams extends GetListParams {
  sortByRole?: "player" | "coach" | "referee";
  sortByGender?: "male" | "female";
}

export type PersonListResponse = ListResponse<Person>;

const base = createCrudApi<Person, PersonPayload>(ENDPOINTS.persons);

export const personsApi = {
  ...base,
  getAll: (params: GetPersonsParams = {}) =>
    http.get<ListResponse<Person>>(ENDPOINTS.persons.getAll, { params }),
};
