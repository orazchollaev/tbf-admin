/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Tüm API isteklerinin temel adresi, örn: https://tkm.basketball/api/tbf */
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
