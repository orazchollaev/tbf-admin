import { defineStore } from "pinia";
import { ref } from "vue";
import { mediaApi } from "../api/media.api";
import type { PhotoItem, VideoItem } from "../types";

export const useMediaStore = defineStore("media", () => {
  // Photos
  const photos = ref<PhotoItem[]>([]);
  const totalPhotos = ref(0);
  const loadingPhotos = ref(false);
  const loadedPhotos = ref(false);
  const photoPage = ref(1);
  const photoPageSize = ref(12);

  // Videos
  const videos = ref<VideoItem[]>([]);
  const totalVideos = ref(0);
  const loadingVideos = ref(false);
  const loadedVideos = ref(false);
  const videoPage = ref(1);
  const videoPageSize = ref(10);

  async function loadPhotos(): Promise<void> {
    loadingPhotos.value = true;
    try {
      const res = await mediaApi.getAllPhotos({
        limit: photoPageSize.value,
        page: photoPage.value,
      });
      photos.value = res.data.photos ?? [];
      totalPhotos.value = res.data.total_count ?? 0;
    } finally {
      loadingPhotos.value = false;
      loadedPhotos.value = true;
    }
  }

  function setPhotoPage(p: number): Promise<void> {
    photoPage.value = p;
    return loadPhotos();
  }

  async function removePhoto(id: number): Promise<void> {
    await mediaApi.deletePhoto(id);
    if (photos.value.length === 1 && photoPage.value > 1) photoPage.value -= 1;
    await loadPhotos();
  }

  async function loadVideos(): Promise<void> {
    loadingVideos.value = true;
    try {
      const res = await mediaApi.getAllVideos({
        limit: videoPageSize.value,
        page: videoPage.value,
      });
      videos.value = res.data.videos ?? [];
      totalVideos.value = res.data.total_count ?? 0;
    } finally {
      loadingVideos.value = false;
      loadedVideos.value = true;
    }
  }

  function setVideoPage(p: number): Promise<void> {
    videoPage.value = p;
    return loadVideos();
  }

  async function removeVideo(id: number): Promise<void> {
    await mediaApi.deleteVideo(id);
    if (videos.value.length === 1 && videoPage.value > 1) videoPage.value -= 1;
    await loadVideos();
  }

  return {
    photos,
    totalPhotos,
    loadingPhotos,
    loadedPhotos,
    photoPage,
    photoPageSize,
    loadPhotos,
    setPhotoPage,
    removePhoto,

    videos,
    totalVideos,
    loadingVideos,
    loadedVideos,
    videoPage,
    videoPageSize,
    loadVideos,
    setVideoPage,
    removeVideo,
  };
});
