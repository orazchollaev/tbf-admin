import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { getToken, setToken, removeToken } from "@/shared/api";
import { authApi } from "../api/auth.api";
import type { LoginPayload } from "../types";

/**
 * Auth store — token'ı localStorage ile senkron tutar (setup-store, id 'auth').
 * login() hatayı yukarı fırlatır; UI (LoginPage) toast ile gösterir.
 */
export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(getToken());
  const isAuthenticated = computed(() => !!token.value);

  async function login(payload: LoginPayload): Promise<void> {
    const { data } = await authApi.login(payload);
    token.value = data.token;
    setToken(data.token);
  }

  function logout(): void {
    token.value = null;
    removeToken();
  }

  return { token, isAuthenticated, login, logout };
});
