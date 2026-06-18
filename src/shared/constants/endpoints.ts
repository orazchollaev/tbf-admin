/**
 * Tüm backend uç noktaları tek kaynakta. baseURL (VITE_API_BASE_URL) http
 * instance'ında tanımlı; burada sadece yol verilir.
 */
export const ENDPOINTS = {
  auth: {
    login: "/admin/auth/login",
  },
  file: {
    upload: "/admin/file/upload-file",
    delete: "/admin/file/delete-file",
  },
  clubs: {
    getAll: "/admin/database/get-all-clubs",
    add: "/admin/database/add-club",
    update: "/admin/database/update-club",
    remove: (id: number) => `/admin/database/delete-club/${id}`,
    dropdown: "/admin/database/clubs-dropdown",
  },
  persons: {
    getAll: "/admin/database/get-all-personals",
    add: "/admin/database/add-personal",
    update: "/admin/database/update-personal",
    remove: (id: number) => `/admin/database/delete-personal/${id}`,
  },
  // Turnuva uçları — backend henüz hazır değil; sözleşmeyi belgeler. Şu an
  // veri mock gateway'den gelir (modules/tournaments/mock). Hazır olunca
  // tournaments.api.ts gövdeleri bu yollara http çağrısıyla değiştirilir.
  tournaments: {
    getAll: "/admin/database/get-all-tournaments",
    add: "/admin/database/add-tournament",
    update: "/admin/database/update-tournament",
    remove: (id: number) => `/admin/database/delete-tournament/${id}`,
  },
} as const;
