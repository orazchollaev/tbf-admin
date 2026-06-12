import { http } from "@/shared/api";
import type { LoginPayload, LoginResponse } from "../types";

/**
 * Auth modülünün HTTP çağrıları. Bileşen/store doğrudan axios çağırmaz;
 * her zaman bu dosya üzerinden gider (modül api/ deseni).
 */
export const authApi = {
  login(payload: LoginPayload) {
    return http.post<LoginResponse>("/admin/auth/login", payload);
  },
};
