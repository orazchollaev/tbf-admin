import { http } from "./http";
import { ENDPOINTS } from "@/shared/constants/endpoints";

/**
 * Genel dosya (resim vb.) yükleme/silme servisi. Modüller arası ortak olduğu
 * için shared/api altında. Yükleme menü/tip query parametreleriyle yapılır
 * (örn. takım logosu için menu="team", type="image").
 */

export interface UploadFileParams {
  /** Dosyanın ait olduğu bölüm, örn: "team". */
  menu: string;
  /** Dosya türü, örn: "image". */
  type: string;
}

/** Yükleme yanıtı — sunucunun döndürdüğü dosya yolu. */
export interface UploadFileResponse {
  file_path: string;
}

export const fileApi = {
  /** multipart/form-data ile dosya yükler; query'de menu & type gönderilir. */
  uploadFile(file: File, params: UploadFileParams) {
    const formData = new FormData();
    formData.append("file", file);
    return http.post<UploadFileResponse>(ENDPOINTS.file.upload, formData, {
      params,
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /** Yüklenmiş bir dosyayı yoluna göre siler. */
  deleteFile(filePath: string) {
    return http.post(ENDPOINTS.file.delete, { file_path: filePath });
  },
};

/** API kökeni (protokol + host), göreli dosya yollarını tam URL'e çevirmek için. */
const API_ORIGIN = new URL(import.meta.env.VITE_API_BASE_URL).origin;

/**
 * Sunucudan gelen göreli dosya yolunu (image_path) görüntülenebilir tam URL'e
 * çevirir. Zaten http(s) ile başlıyorsa olduğu gibi döndürür.
 */
export function resolveFileUrl(path?: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}/${path.replace(/^\/+/, "")}`;
}
