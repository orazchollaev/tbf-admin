import { createCrudApi } from "@/shared/api/createCrudApi";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { GetListParams, ListResponse } from "@/shared/types/api";
import type { Person, PersonPayload } from "../types";

export type GetPersonsParams = GetListParams;

export type PersonListResponse = ListResponse<Person>;

export const personsApi = createCrudApi<Person, PersonPayload>(
  ENDPOINTS.persons,
);
