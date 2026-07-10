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
    categories: "/admin/national-team/get-all-categories",
    addCategory: "/admin/national-team/add-category",
    updateCategory: "/admin/national-team/update-category",
    deleteCategory: "/admin/national-team/delete-category",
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
  news: {
    getAll: "/admin/news/all",
    add: "/admin/news/add",
    update: "/admin/news/update",
    remove: "/admin/news/delete",
  },
  media: {
    getAllPhotos: "/admin/media/get-all-photos",
    getPhotoById: "/admin/media/get-photo-by-id",
    addPhoto: "/admin/media/add-photo",
    updatePhoto: "/admin/media/update-photo",
    deletePhoto: "/admin/media/delete-photo",
    getAllVideos: "/admin/media/get-all-videos",
    addVideo: "/admin/media/add-video",
    updateVideo: "/admin/media/update-video",
    deleteVideo: "/admin/media/delete-video",
    uploadChunk: "/admin/media/upload-chunk",
    mergeChunks: "/admin/media/merge-chunks",
  },
  about: {
    getLeaders: "/admin/about-as/all",
    addLeader: "/admin/about-as/add",
    updateLeader: "/admin/about-as/update",
    deleteLeader: "/admin/about-as/delete",
    getAchievements: "/admin/about-as/get-all-achievements",
    addAchievement: "/admin/about-as/add-achievements",
    updateAchievement: "/admin/about-as/update-achievements",
    deleteAchievement: (id: number) =>
      `/admin/about-as/delete-achievements/${id}`,
    getSections: "/admin/about-as/sections",
    sectionsDropdown: "/admin/about-as/sections/dropdown",
    addSection: "/admin/about-as/sections",
    updateSection: "/admin/about-as/sections",
    deleteSection: (id: number) => `/admin/about-as/sections/${id}`,
    getAboutUs: "/admin/about-as/about-us",
    addAboutUs: "/admin/about-as/about-us",
    updateAboutUs: "/admin/about-as/about-us",
    deleteAboutUs: (id: number) => `/admin/about-as/about-us/${id}`,
  },
  contact: {
    get: "/admin/contact/get-contact",
    update: "/admin/contact/update-contact",
    getSocials: "/admin/contact/get-all-sosial-network",
    addSocial: "/admin/contact/add-sosial-network",
    updateSocial: "/admin/contact/update-sosial-network",
    deleteSocial: (id: number) => `/admin/contact/delete-sosial-network/${id}`,
  },
  // Ana sayfa içeriği — etkinlik takvimi (sayfalı) ve partnerler (sayfasız).
  // delete uçları gövde yerine ?id= query parametresi bekler.
  homePage: {
    getAllEvents: "/admin/home-page/get-all-events",
    addEvent: "/admin/home-page/add-event",
    updateEvent: "/admin/home-page/update-event",
    deleteEvent: "/admin/home-page/delete-event",
    getAllPartners: "/admin/home-page/get-all-partners",
    addPartner: "/admin/home-page/add-partner",
    updatePartner: "/admin/home-page/update-partner",
    deletePartner: "/admin/home-page/delete-partner",
  },
  documents: {
    getAll: "/admin/database/get-all-document",
    add: "/admin/database/add-document",
    update: "/admin/database/update-document",
    remove: (id: number) => `/admin/database/delete-document/${id}`,
  },
} as const;
