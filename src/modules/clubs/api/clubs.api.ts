import { http } from "@/shared/api";
import { createCrudApi } from "@/shared/api/createCrudApi";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { GetListParams, ListResponse } from "@/shared/types/api";
import type { Lang } from "@/shared/types/lang";
import type { Club, ClubPayload } from "../types";

export type GetClubsParams = GetListParams;

export type ClubListResponse = ListResponse<Club>;

export interface ClubDropdownItem {
  id: number;
  name: string;
}

export interface ClubDropdownParams extends GetListParams {
  lang?: Lang;
}

export const clubsApi = {
  ...createCrudApi<Club, ClubPayload>(ENDPOINTS.clubs),
  dropdown: (params: ClubDropdownParams = {}) =>
    http.get<ClubDropdownItem[]>(ENDPOINTS.clubs.dropdown, {
      params,
    }),
};
