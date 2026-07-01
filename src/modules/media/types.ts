import type { Localized } from "@/shared/types/lang";

export interface PhotoItem {
  id: number;
  name_tm: string;
  name_ru: string;
  name_en: string;
  image_path: string;
  slider_path?: string;
  images: string[];
  content_status?: string;
}

export interface PhotoPayload {
  id?: number;
  name_tm: string;
  name_ru: string;
  name_en: string;
  image_path: string;
  images: string[];
  content_status: string;
}

export interface VideoItem {
  id: number;
  name_tm: string;
  name_ru: string;
  name_en: string;
  video_path: string;
  original_path?: string;
  status: string;
  cutting_status?: boolean;
  duration: string;
  image_path: string;
  view_count?: number | null;
}

export interface VideoPayload {
  id?: number;
  name_tm: string;
  name_ru: string;
  name_en: string;
  video_path: string;
  status: string;
  duration: string;
  image_path: string;
  original_path: string;
}

export interface PhotoFormModel {
  name: Localized;
  imagePath: string | null;
  images: string[];
  content_status: string;
}

export interface VideoFormModel {
  name: Localized;
  imagePath: string | null;
  videoPath: string;
  status: string;
  duration: string;
  original_path: string;
}

export const PHOTO_STATUSES = [
  { value: "published", label: "Опубликовано" },
  { value: "draft", label: "Черновик" },
] as const;

export const VIDEO_STATUSES = [
  { value: "published", label: "Опубликовано" },
  { value: "draft", label: "Черновик" },
] as const;
