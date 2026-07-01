<script setup lang="ts">
import { reactive, ref } from "vue";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import VideoUploadField from "@/shared/components/VideoUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { mediaApi } from "../api/media.api";
import {
  emptyVideoFormModel,
  videoToFormModel,
  videoToPayload,
} from "../mappers";
import { VIDEO_STATUSES } from "../types";
import type { VideoItem } from "../types";
import type { Lang } from "@/shared/types/lang";

const props = defineProps<{ video?: VideoItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

const model = reactive(
  props.video ? videoToFormModel(props.video) : emptyVideoFormModel(),
);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.name, "Введите название хотя бы на одном языке."),
    rule.required(model.videoPath, "Укажите путь к видео."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = videoToPayload(
      model,
      props.video ? props.video.id : undefined,
    );
    if (props.video) {
      await mediaApi.updateVideo({ ...payload, id: props.video.id });
      notify.success("Видео обновлено.");
    } else {
      await mediaApi.addVideo(payload);
      notify.success("Видео добавлено.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить.");
  } finally {
    submitting.value = false;
  }
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="video-form">
    <LangSelector v-model="activeLang" />

    <LangField
      v-model="model.name"
      :lang="activeLang"
      label="Название"
      required
      id="video-name"
    />

    <div class="video-form__field">
      <label>Видео файл <span class="required">*</span></label>
      <VideoUploadField
        v-model="model.videoPath"
        :menu="FILE_MENU.media"
        choose-label="Выбрать видео"
        @duration-detected="model.duration = $event"
        @original-path-detected="model.original_path = $event"
        :messages="{
          uploaded: 'Видео загружено.',
          uploadError: 'Не удалось загрузить видео.',
          removed: 'Видео удалено.',
          removeError: 'Не удалось удалить видео.',
        }"
      />
    </div>

    <div class="video-form__field">
      <label for="video-duration">Длительность</label>
      <InputText
        id="video-duration"
        v-model="model.duration"
        placeholder="00:00"
      />
    </div>

    <div class="video-form__field">
      <label>Статус</label>
      <Select
        v-model="model.status"
        :options="[...VIDEO_STATUSES]"
        option-label="label"
        option-value="value"
        append-to="body"
      />
    </div>

    <div class="video-form__section">
      <p class="video-form__section-title">Превью</p>
      <ImageUploadField
        v-model="model.imagePath"
        :menu="FILE_MENU.media"
        :type="FILE_TYPE.image"
        choose-label="Выбрать превью"
        icon="pi pi-video"
        fit="cover"
        alt="Превью видео"
        :messages="{
          uploaded: 'Превью загружено.',
          uploadError: 'Не удалось загрузить превью.',
          removed: 'Превью удалено.',
          removeError: 'Не удалось удалить превью.',
        }"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.video-form {
  display: flex;
  flex-direction: column;
  gap: $space-lg;

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;

    label {
      font-size: 13px;
      font-weight: 500;
    }

    :deep(.p-inputtext) {
      width: 100%;
    }
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: $space-sm;
  }

  &__section-title {
    font-size: 13px;
    font-weight: 600;
    margin: 0;
    color: $color-text;
  }

  .required {
    color: $color-danger;
  }
}
</style>
