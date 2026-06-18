import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type { LoginPayload, LoginResponse } from "../types";

/**
 * Auth modülünün HTTP çağrıları. Bileşen/store doğrudan axios çağırmaz;
 * her zaman bu dosya üzerinden gider (modül api/ deseni).
 */
export const authApi = {
  login(payload: LoginPayload) {
    return http.post<LoginResponse>(ENDPOINTS.auth.login, payload);
  },
};
