import axios from "axios";
import { getToken, removeToken } from "./token";

/**
 * Uygulama genelinde tek axios instance'ı.
 * baseURL .env'deki VITE_API_BASE_URL'den gelir (örn. .../api/tbf), yani
 * çağrılarda sadece endpoint yolu verilir: http.post('/admin/auth/login', ...).
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Request: token varsa Authorization header'ı ekle.
http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: 401'de oturumu temizle ve login'e yönlendir.
// router statik import edilirse http <-> router döngüsü oluşur; bu yüzden
// dinamik import ile döngü kırılır.
http.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      removeToken();
      const { router } = await import("@/router");
      if (router.currentRoute.value.name !== "login") {
        router.push({ name: "login" });
      }
    }
    return Promise.reject(error);
  },
);
