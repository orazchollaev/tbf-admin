import { makeLocalized, emptyLocalized } from "@/shared/utils/localized";
import type {
  PhotoItem,
  PhotoPayload,
  PhotoFormModel,
  VideoItem,
  VideoPayload,
  VideoFormModel,
} from "./types";

export function photoToFormModel(item: PhotoItem): PhotoFormModel {
  return {
    name: makeLocalized(item.name_tm, item.name_ru, item.name_en),
    imagePath: item.image_path || null,
    images: item.images ?? [],
    content_status: item.content_status ?? "published",
  };
}

export function photoToPayload(m: PhotoFormModel, id?: number): PhotoPayload {
  return {
    ...(id !== undefined ? { id } : {}),
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    image_path: m.imagePath ?? "",
    images: m.images,
    content_status: m.content_status,
  };
}

export function emptyPhotoFormModel(): PhotoFormModel {
  return {
    name: emptyLocalized(),
    imagePath: null,
    images: [],
    content_status: "published",
  };
}

export function videoToFormModel(item: VideoItem): VideoFormModel {
  return {
    name: makeLocalized(item.name_tm, item.name_ru, item.name_en),
    imagePath: item.image_path || null,
    videoPath: item.video_path ?? "",
    status: item.status ?? "published",
    duration: item.duration ?? "",
    original_path: item.original_path ?? "",
  };
}

export function videoToPayload(m: VideoFormModel, id?: number): VideoPayload {
  return {
    ...(id !== undefined ? { id } : {}),
    name_tm: m.name.tk,
    name_ru: m.name.ru,
    name_en: m.name.en,
    image_path: m.imagePath ?? "",
    video_path: m.videoPath,
    status: m.status,
    duration: m.duration,
    original_path: m.original_path,
  };
}

export function emptyVideoFormModel(): VideoFormModel {
  return {
    name: emptyLocalized(),
    imagePath: null,
    videoPath: "",
    status: "published",
    duration: "",
    original_path: "",
  };
}
