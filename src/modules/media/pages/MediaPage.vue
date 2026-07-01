<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import DataTable, { type DataTablePageEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Tabs from "primevue/tabs";
import Tab from "primevue/tab";
import TabList from "primevue/tablist";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useMediaStore } from "../store/media.store";
import { pickLocalized } from "@/shared/utils/localized";
import PhotoForm from "../components/PhotoForm.vue";
import VideoForm from "../components/VideoForm.vue";
import VideoPlayer from "@/shared/components/VideoPlayer.vue";
import type { PhotoItem, VideoItem } from "../types";

const mediaStore = useMediaStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

// Photos CRUD
const {
  showForm: showPhotoForm,
  editing: editingPhoto,
  formRef: photoFormRef,
  modalHeader: photoModalHeader,
  openCreate: openCreatePhoto,
  openEdit: openEditPhoto,
  submitForm: submitPhotoForm,
  onSaved: onPhotoSaved,
} = useCrudList<PhotoItem>({
  createLabel: "Добавить фото",
  editLabel: "Редактировать фото",
  reload: mediaStore.loadPhotos,
  onSearch: async () => {},
  refKey: "photoFormRef",
});

// Videos CRUD
const {
  showForm: showVideoForm,
  editing: editingVideo,
  formRef: videoFormRef,
  modalHeader: videoModalHeader,
  openCreate: openCreateVideo,
  openEdit: openEditVideo,
  submitForm: submitVideoForm,
  onSaved: onVideoSaved,
} = useCrudList<VideoItem>({
  createLabel: "Добавить видео",
  editLabel: "Редактировать видео",
  reload: mediaStore.loadVideos,
  onSearch: async () => {},
  refKey: "videoFormRef",
});

const photoLoadingRows = computed(() => skeletonRows(mediaStore.photoPageSize));
const videoLoadingRows = computed(() => skeletonRows(mediaStore.videoPageSize));

function onPhotoPage(event: DataTablePageEvent): void {
  mediaStore.setPhotoPage(event.page + 1);
}
function onVideoPage(event: DataTablePageEvent): void {
  mediaStore.setVideoPage(event.page + 1);
}

function onDeletePhoto(item: PhotoItem): void {
  confirmDelete({
    header: "Удаление фото",
    message: `Удалить «${pickLocalized(item.name_ru, item.name_tm, item.name_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await mediaStore.removePhoto(item.id);
        notify.success("Фото удалено.");
      } catch {
        notify.error("Не удалось удалить фото.");
      }
    },
  });
}

function onDeleteVideo(item: VideoItem): void {
  confirmDelete({
    header: "Удаление видео",
    message: `Удалить «${pickLocalized(item.name_ru, item.name_tm, item.name_en)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await mediaStore.removeVideo(item.id);
        notify.success("Видео удалено.");
      } catch {
        notify.error("Не удалось удалить видео.");
      }
    },
  });
}

const activeTab = ref("photos");

const playingSrc = ref<string | null>(null);
function openPlayer(item: VideoItem) {
  playingSrc.value = item.video_path ?? null;
}
function closePlayer() {
  playingSrc.value = null;
}

onMounted(() => {
  mediaStore.loadPhotos();
  mediaStore.loadVideos();
});
</script>

<template>
  <section class="media-page">
    <div class="media-page__header">
      <h2 class="media-page__title">Медиа</h2>
      <div class="media-page__toolbar">
        <Button
          v-if="activeTab === 'photos'"
          label="Добавить фото"
          icon="pi pi-plus"
          @click="openCreatePhoto"
        />
        <Button
          v-else
          label="Добавить видео"
          icon="pi pi-plus"
          @click="openCreateVideo"
        />
      </div>
    </div>

    <Tabs v-model:value="activeTab">
      <TabList>
        <Tab value="photos">
          <i class="pi pi-image" style="margin-right: 6px" /> Фотографии
        </Tab>
        <Tab value="videos">
          <i class="pi pi-video" style="margin-right: 6px" /> Видео
        </Tab>
      </TabList>

      <TabPanels>
        <!-- Photos Tab -->
        <TabPanel value="photos">
          <DataTable
            :value="
              mediaStore.loadedPhotos && !mediaStore.loadingPhotos
                ? mediaStore.photos
                : photoLoadingRows
            "
            lazy
            paginator
            :rows="mediaStore.photoPageSize"
            :total-records="mediaStore.totalPhotos"
            :first="(mediaStore.photoPage - 1) * mediaStore.photoPageSize"
            data-key="id"
            striped-rows
            @page="onPhotoPage"
          >
            <template #empty>
              <div v-if="!mediaStore.loadingPhotos" class="media-page__empty">
                <i class="pi pi-images" />
                <p>Фотографии не найдены.</p>
                <Button
                  label="Добавить фото"
                  icon="pi pi-plus"
                  size="small"
                  @click="openCreatePhoto"
                />
              </div>
            </template>

            <Column header="Обложка" style="width: 80px">
              <template #body="{ data }">
                <Skeleton
                  v-if="mediaStore.loadingPhotos"
                  width="64px"
                  height="44px"
                />
                <img
                  v-else-if="data.image_path"
                  :src="resolveFileUrl(data.image_path)"
                  alt="cover"
                  class="media-page__thumb"
                />
                <div v-else class="media-page__thumb-placeholder">
                  <i class="pi pi-image" />
                </div>
              </template>
            </Column>

            <Column header="Название">
              <template #body="{ data }">
                <Skeleton v-if="mediaStore.loadingPhotos" width="70%" />
                <div v-else class="media-page__name">
                  {{ pickLocalized(data.name_ru, data.name_tm, data.name_en) }}
                </div>
              </template>
            </Column>

            <Column header="Изображений" style="width: 120px">
              <template #body="{ data }">
                <Skeleton v-if="mediaStore.loadingPhotos" width="40px" />
                <template v-else>{{ data.images?.length ?? 0 }}</template>
              </template>
            </Column>

            <Column header="Действия" style="width: 110px">
              <template #body="{ data }">
                <Skeleton
                  v-if="mediaStore.loadingPhotos"
                  width="80px"
                  height="2rem"
                />
                <div v-else class="media-page__actions">
                  <Button
                    icon="pi pi-pencil"
                    severity="secondary"
                    text
                    rounded
                    aria-label="Редактировать"
                    @click="openEditPhoto(data)"
                  />
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    rounded
                    aria-label="Удалить"
                    @click="onDeletePhoto(data)"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </TabPanel>

        <!-- Videos Tab -->
        <TabPanel value="videos">
          <DataTable
            :value="
              mediaStore.loadedVideos && !mediaStore.loadingVideos
                ? mediaStore.videos
                : videoLoadingRows
            "
            lazy
            paginator
            :rows="mediaStore.videoPageSize"
            :total-records="mediaStore.totalVideos"
            :first="(mediaStore.videoPage - 1) * mediaStore.videoPageSize"
            data-key="id"
            striped-rows
            @page="onVideoPage"
          >
            <template #empty>
              <div v-if="!mediaStore.loadingVideos" class="media-page__empty">
                <i class="pi pi-video" />
                <p>Видео не найдено.</p>
                <Button
                  label="Добавить видео"
                  icon="pi pi-plus"
                  size="small"
                  @click="openCreateVideo"
                />
              </div>
            </template>

            <Column header="Превью" style="width: 80px">
              <template #body="{ data }">
                <Skeleton
                  v-if="mediaStore.loadingVideos"
                  width="64px"
                  height="44px"
                />
                <img
                  v-else-if="data.image_path"
                  :src="resolveFileUrl(data.image_path)"
                  alt="preview"
                  class="media-page__thumb"
                />
                <div v-else class="media-page__thumb-placeholder">
                  <i class="pi pi-video" />
                </div>
              </template>
            </Column>

            <Column header="Название">
              <template #body="{ data }">
                <Skeleton v-if="mediaStore.loadingVideos" width="70%" />
                <div v-else class="media-page__name">
                  {{ pickLocalized(data.name_ru, data.name_tm, data.name_en) }}
                </div>
              </template>
            </Column>

            <Column header="Длительность" style="width: 110px">
              <template #body="{ data }">
                <Skeleton v-if="mediaStore.loadingVideos" width="60px" />
                <template v-else>{{ data.duration || "—" }}</template>
              </template>
            </Column>

            <Column header="Просм." style="width: 80px">
              <template #body="{ data }">
                <Skeleton v-if="mediaStore.loadingVideos" width="40px" />
                <template v-else>{{ data.view_count ?? 0 }}</template>
              </template>
            </Column>

            <Column header="Действия" style="width: 110px">
              <template #body="{ data }">
                <Skeleton
                  v-if="mediaStore.loadingVideos"
                  width="80px"
                  height="2rem"
                />
                <div v-else class="media-page__actions">
                  <Button
                    icon="pi pi-play"
                    severity="secondary"
                    text
                    rounded
                    aria-label="Воспроизвести"
                    @click="openPlayer(data)"
                  />
                  <Button
                    icon="pi pi-pencil"
                    severity="secondary"
                    text
                    rounded
                    aria-label="Редактировать"
                    @click="openEditVideo(data)"
                  />
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    rounded
                    aria-label="Удалить"
                    @click="onDeleteVideo(data)"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </TabPanel>
      </TabPanels>
    </Tabs>

    <!-- Photo Modal -->
    <AppModal
      v-model:visible="showPhotoForm"
      :header="photoModalHeader"
      width="560px"
    >
      <PhotoForm
        v-if="showPhotoForm"
        :key="editingPhoto?.id ?? 'new-photo'"
        ref="photoFormRef"
        :photo="editingPhoto"
        @saved="onPhotoSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showPhotoForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="photoFormRef?.submitting"
          @click="submitPhotoForm"
        />
      </template>
    </AppModal>

    <!-- Video Player Dialog -->
    <AppModal
      :visible="!!playingSrc"
      header="Воспроизведение"
      width="680px"
      @update:visible="closePlayer"
    >
      <VideoPlayer :src="playingSrc" />
    </AppModal>

    <!-- Video Modal -->
    <AppModal
      v-model:visible="showVideoForm"
      :header="videoModalHeader"
      width="560px"
    >
      <VideoForm
        v-if="showVideoForm"
        :key="editingVideo?.id ?? 'new-video'"
        ref="videoFormRef"
        :video="editingVideo"
        @saved="onVideoSaved"
      />
      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showVideoForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="videoFormRef?.submitting"
          @click="submitVideoForm"
        />
      </template>
    </AppModal>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/media.scss";
</style>
