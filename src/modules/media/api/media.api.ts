import { http } from "@/shared/api";
import { ENDPOINTS } from "@/shared/constants/endpoints";
import type {
  PhotoItem,
  PhotoPayload,
  VideoItem,
  VideoPayload,
} from "../types";

export interface PhotoListResponse {
  photos: PhotoItem[];
  total_count: number;
}

export interface VideoListResponse {
  videos: VideoItem[];
  total_count: number;
}

export interface MediaListParams {
  limit?: number;
  page?: number;
}

export const mediaApi = {
  getAllPhotos: (params: MediaListParams = {}) =>
    http.get<PhotoListResponse>(ENDPOINTS.media.getAllPhotos, { params }),

  getPhotoById: (id: number) =>
    http.get<PhotoItem[]>(`${ENDPOINTS.media.getPhotoById}/${id}`),

  addPhoto: (payload: PhotoPayload) =>
    http.post(ENDPOINTS.media.addPhoto, payload),

  updatePhoto: (payload: PhotoPayload & { id: number }) =>
    http.put(ENDPOINTS.media.updatePhoto, payload),

  deletePhoto: (id: number) =>
    http.delete(ENDPOINTS.media.deletePhoto, { params: { id } }),

  getAllVideos: (params: MediaListParams = {}) =>
    http.get<VideoListResponse>(ENDPOINTS.media.getAllVideos, { params }),

  addVideo: (payload: VideoPayload) =>
    http.post(ENDPOINTS.media.addVideo, payload),

  updateVideo: (payload: VideoPayload & { id: number }) =>
    http.put(ENDPOINTS.media.updateVideo, payload),

  deleteVideo: (id: number) =>
    http.delete(ENDPOINTS.media.deleteVideo, { params: { id } }),
};
