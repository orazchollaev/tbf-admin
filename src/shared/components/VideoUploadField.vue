<script setup lang="ts">
import { ref } from "vue";
import FileUpload from "primevue/fileupload";
import Button from "primevue/button";
import type { FileUploadSelectEvent } from "primevue/fileupload";
import { useChunkedUpload } from "@/shared/composables/useChunkedUpload";
import { useNotify } from "@/shared/composables/useNotify";
import { resolveFileUrl, fileApi } from "@/shared/api";

const model = defineModel<string | null>({ required: true });

const props = defineProps<{
  menu: string;
  chooseLabel: string;
  messages?: {
    uploaded?: string;
    uploadError?: string;
    removed?: string;
    removeError?: string;
  };
}>();

const emit = defineEmits<{
  durationDetected: [duration: string];
  originalPathDetected: [original_path: string];
}>();

const notify = useNotify();
const { uploading, progress, upload } = useChunkedUpload();
const inputKey = ref(0);
const previewUrl = ref<string | null>(null);

const msg = {
  uploaded: "Видео загружено.",
  uploadError: "Не удалось загрузить видео.",
  removed: "Видео удалено.",
  removeError: "Не удалось удалить видео.",
  ...props.messages,
};

async function onSelect(event: FileUploadSelectEvent): Promise<void> {
  const file = (Array.isArray(event.files) ? event.files[0] : event.files) as
    | File
    | undefined;
  if (!file) return;

  const previous = model.value;

  try {
    const result = await upload(file, props.menu);
    model.value = result.file_path;
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = URL.createObjectURL(file);
    if (result.original_path)
      emit("originalPathDetected", result.original_path);
    if (result.duration) emit("durationDetected", result.duration);
    if (previous) fileApi.deleteFile(previous).catch(() => {});
    notify.success(msg.uploaded);
  } catch (e) {
    console.log(e);
    notify.error(msg.uploadError);
  }
}

async function remove(): Promise<void> {
  const current = model.value;
  if (!current) return;
  try {
    await fileApi.deleteFile(current);
    model.value = null;
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = null;
    inputKey.value++;
    notify.info(msg.removed);
  } catch {
    notify.error(msg.removeError);
  }
}

const videoSrc = () =>
  previewUrl.value ?? (model.value ? resolveFileUrl(model.value) : null);
</script>

<template>
  <div class="video-upload">
    <div class="video-upload__box">
      <video
        v-if="videoSrc()"
        :src="videoSrc()!"
        class="video-upload__preview"
        controls
      />
      <i v-else class="pi pi-video video-upload__icon" />
    </div>

    <div class="video-upload__actions">
      <FileUpload
        :key="inputKey"
        mode="basic"
        :auto="false"
        accept="video/*"
        :choose-label="chooseLabel"
        choose-icon="pi pi-upload"
        custom-upload
        :disabled="uploading"
        @select="onSelect"
      />

      <div v-if="uploading" class="video-upload__progress">
        <div
          class="video-upload__progress-bar"
          :style="{ width: progress + '%' }"
        />
        <small class="video-upload__hint">{{ progress }}% yüklendi…</small>
      </div>

      <Button
        v-if="model && !uploading"
        type="button"
        label="Удалить"
        icon="pi pi-trash"
        severity="danger"
        text
        size="small"
        @click="remove"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.video-upload {
  @include flex(flex-start, flex-start, $space-lg);

  &__box {
    @include flex-center;
    width: 160px;
    height: 90px;
    flex-shrink: 0;
    border-radius: $radius-md;
    border: 1px dashed $color-border;
    background: $color-bg;
    overflow: hidden;
  }

  &__preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__icon {
    font-size: 28px;
    color: $color-text-muted;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: $space-sm;
    padding-top: $space-xs;
  }

  &__progress {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 160px;
  }

  &__progress-bar {
    height: 4px;
    border-radius: 2px;
    background: var(--p-primary-color, #3b82f6);
    transition: width 0.2s ease;
  }

  &__hint {
    color: $color-text-muted;
    font-size: 12px;
  }
}
</style>
