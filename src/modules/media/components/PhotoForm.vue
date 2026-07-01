<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import Select from "primevue/select";
import FileUpload from "primevue/fileupload";
import Button from "primevue/button";
import type { FileUploadSelectEvent } from "primevue/fileupload";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { fileApi, resolveFileUrl } from "@/shared/api";
import { mediaApi } from "../api/media.api";
import {
  emptyPhotoFormModel,
  photoToFormModel,
  photoToPayload,
} from "../mappers";
import { PHOTO_STATUSES } from "../types";
import type { PhotoItem } from "../types";
import type { Lang } from "@/shared/types/lang";

const props = defineProps<{ photo?: PhotoItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();
const activeLang = ref<Lang>("ru");
const submitting = ref(false);
const imageAdding = ref(false);
const imageAddKey = ref(0);

const model = reactive(emptyPhotoFormModel());
const loadingData = ref(false);

onMounted(async () => {
  if (props.photo?.id) {
    loadingData.value = true;
    try {
      const { data } = await mediaApi.getPhotoById(props.photo.id);
      const item = Array.isArray(data) ? data[0] : data;
      if (!item) throw new Error("empty response");
      Object.assign(model, photoToFormModel(item));
    } catch {
      notify.error("Не удалось загрузить данные.");
    } finally {
      loadingData.value = false;
    }
  }
});

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.name, "Введите название хотя бы на одном языке."),
    rule.required(model.imagePath, "Обложка обязательна."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = photoToPayload(
      model,
      props.photo ? props.photo.id : undefined,
    );
    if (props.photo) {
      await mediaApi.updatePhoto({ ...payload, id: props.photo.id });
      notify.success("Фото обновлено.");
    } else {
      await mediaApi.addPhoto(payload);
      notify.success("Фото добавлено.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить.");
  } finally {
    submitting.value = false;
  }
}

async function addImage(event: FileUploadSelectEvent): Promise<void> {
  const files = (
    Array.isArray(event.files) ? event.files : [event.files]
  ) as File[];
  if (!files.length) return;
  imageAdding.value = true;
  try {
    const results = await Promise.allSettled(
      files.map((f) =>
        fileApi.uploadFile(f, { menu: FILE_MENU.media, type: FILE_TYPE.image }),
      ),
    );
    let added = 0;
    for (const r of results) {
      if (r.status === "fulfilled") {
        model.images.push(r.value.data.file_path);
        added++;
      }
    }
    imageAddKey.value++;
    if (added) notify.success(`Добавлено фото: ${added}.`);
    if (added < results.length)
      notify.error(`Не удалось загрузить: ${results.length - added}.`);
  } finally {
    imageAdding.value = false;
  }
}

async function removeImage(index: number, path: string): Promise<void> {
  try {
    await fileApi.deleteFile(path);
    model.images.splice(index, 1);
    notify.info("Фото удалено.");
  } catch {
    notify.error("Не удалось удалить фото.");
  }
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="photo-form">
    <div v-if="loadingData" class="photo-form__loading">
      <i class="pi pi-spin pi-spinner" /> Загрузка…
    </div>
    <template v-else>
      <LangSelector v-model="activeLang" />

      <LangField
        v-model="model.name"
        :lang="activeLang"
        label="Название"
        required
        id="photo-name"
      />

      <div class="photo-form__field">
        <label>Статус</label>
        <Select
          v-model="model.content_status"
          :options="[...PHOTO_STATUSES]"
          option-label="label"
          option-value="value"
          append-to="body"
        />
      </div>

      <div class="photo-form__section">
        <p class="photo-form__section-title">
          Обложка <span class="required">*</span>
        </p>
        <ImageUploadField
          v-model="model.imagePath"
          :menu="FILE_MENU.media"
          :type="FILE_TYPE.image"
          choose-label="Выбрать обложку"
          icon="pi pi-image"
          fit="cover"
          alt="Обложка"
          :messages="{
            uploaded: 'Обложка загружена.',
            uploadError: 'Не удалось загрузить обложку.',
            removed: 'Обложка удалена.',
            removeError: 'Не удалось удалить обложку.',
          }"
        />
      </div>

      <div class="photo-form__section">
        <p class="photo-form__section-title">Фотографии</p>
        <div class="photo-form__images">
          <div
            v-for="(path, i) in model.images"
            :key="path"
            class="photo-form__image-item"
          >
            <img
              :src="resolveFileUrl(path)"
              alt="Фото"
              class="photo-form__image-thumb"
            />
            <Button
              type="button"
              icon="pi pi-times"
              severity="danger"
              size="small"
              rounded
              class="photo-form__image-remove"
              @click="removeImage(i, path)"
            />
          </div>
        </div>
        <FileUpload
          :key="imageAddKey"
          mode="basic"
          :auto="false"
          :multiple="true"
          accept="image/*"
          choose-label="Добавить фото"
          choose-icon="pi pi-plus"
          custom-upload
          :disabled="imageAdding"
          @select="addImage"
        />
        <small v-if="imageAdding" class="photo-form__hint">Загрузка…</small>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.photo-form {
  display: flex;
  flex-direction: column;
  gap: $space-lg;

  &__section {
    display: flex;
    flex-direction: column;
    gap: $space-sm;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;

    label {
      font-size: 13px;
      font-weight: 600;
      color: $color-text;
    }
  }

  &__section-title {
    font-size: 13px;
    font-weight: 600;
    margin: 0;
    color: $color-text;
  }

  &__images {
    display: flex;
    flex-wrap: wrap;
    gap: $space-sm;
  }

  &__image-item {
    position: relative;
    width: 96px;
    height: 96px;
  }

  &__image-thumb {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: $radius-md;
    border: 1px solid $color-border;
  }

  &__image-remove {
    position: absolute !important;
    top: -8px;
    right: -8px;
    width: 22px !important;
    height: 22px !important;
    padding: 0 !important;
  }

  &__hint {
    color: $color-text-muted;
    font-size: 12px;
  }

  &__loading {
    padding: $space-lg;
    text-align: center;
    color: $color-text-muted;
    font-size: 14px;

    i {
      margin-right: $space-xs;
    }
  }

  .required {
    color: $color-danger;
  }
}
</style>
