import { ref } from "vue";
import { http } from "@/shared/api/http";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import { v4 as uuidv4 } from "uuid";

const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB

export interface ChunkUploadResult {
  duration: string;
  file_path: string;
  original_path: string;
}

export function useChunkedUpload() {
  const uploading = ref(false);
  const progress = ref(0);

  async function upload(file: File, menu: string): Promise<ChunkUploadResult> {
    uploading.value = true;
    progress.value = 0;

    const file_id = uuidv4();
    const total = Math.ceil(file.size / CHUNK_SIZE);

    try {
      for (let i = 0; i < total; i++) {
        const start = i * CHUNK_SIZE;
        const chunk = file.slice(start, start + CHUNK_SIZE);

        const body = new FormData();
        body.append("chunk", chunk);
        body.append("file_id", file_id);
        body.append("index", String(i));

        await http.post(ENDPOINTS.media.uploadChunk, body, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        progress.value = Math.round(((i + 1) / total) * 100);
      }

      const mergeBody = new FormData();
      mergeBody.append("file_id", file_id);
      mergeBody.append("total", String(total));
      mergeBody.append("menu", menu);

      const { data } = await http.post<ChunkUploadResult>(
        ENDPOINTS.media.mergeChunks,
        mergeBody,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      return data;
    } finally {
      uploading.value = false;
    }
  }

  return { uploading, progress, upload };
}
