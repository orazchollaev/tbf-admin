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
  // Milli takım (Türkmenistan) — oyuncu/antrenör kadroları.
  // format/type/gender free-string; serbest değerler frontend'de tanımlı.
  nationalTeam: {
    players: "/admin/national-team/get-all-players",
    addPlayer: "/admin/national-team/add-player",
    updatePlayer: "/admin/national-team/update-player",
    deletePlayer: "/admin/national-team/delete-player",
    coaches: "/admin/national-team/get-all-coaches",
    addCoach: "/admin/national-team/add-coach",
    updateCoach: "/admin/national-team/update-coach",
    deleteCoach: "/admin/national-team/delete-coach",
    playersDropdown: "/admin/national-team/dropdown-players",
    coachesDropdown: "/admin/national-team/dropdown-coaches",
  },
  // Turnuva yönetimi — yeni backend (tm_* tabloları, /admin/tournaments).
  // Eski /admin/tournament (winners/schedule) ile karışmaz.
  tournaments: {
    getAll: "/admin/tournaments",
    add: "/admin/tournaments",
    byId: (id: number) => `/admin/tournaments/${id}`,
    update: (id: number) => `/admin/tournaments/${id}`,
    remove: (id: number) => `/admin/tournaments/${id}`,
    ageCategories: "/admin/tournaments/age-categories",
    // list+add are tournament-nested; update+remove are flat (entity id is unique)
    categories: (tid: number) => `/admin/tournaments/${tid}/categories`,
    categoryItem: (id: number) => `/admin/tournaments/categories/${id}`,
    courts: (tid: number) => `/admin/tournaments/${tid}/courts`,
    courtItem: (id: number) => `/admin/tournaments/courts/${id}`,
    teams: (tid: number) => `/admin/tournaments/${tid}/teams`,
    teamItem: (id: number) => `/admin/tournaments/teams/${id}`,
    matches: (tid: number) => `/admin/tournaments/${tid}/matches`,
    matchItem: (id: number) => `/admin/tournaments/matches/${id}`,
    matchesGenerate: (tid: number) =>
      `/admin/tournaments/${tid}/matches/generate`,
    matchesAppend: (tid: number) =>
      `/admin/tournaments/${tid}/matches/append-generated`,
    matchesSaveMany: "/admin/tournaments/matches/save-many",
    matchesClearCategory: (c: number) =>
      `/admin/tournaments/matches/clear-category/${c}`,
    matchesClearPlayoff: (c: number) =>
      `/admin/tournaments/matches/clear-playoff/${c}`,
  },
} as const;
