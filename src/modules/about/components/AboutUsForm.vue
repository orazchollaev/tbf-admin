<script setup lang="ts">
import { reactive, ref } from "vue";
import Textarea from "primevue/textarea";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { aboutApi } from "../api/about.api";
import {
  emptyAboutUsFormModel,
  aboutUsToFormModel,
  aboutUsToPayload,
} from "../mappers";
import type { AboutUsItem, AboutUsType } from "../types";
import type { Lang } from "@/shared/types/lang";

const props = defineProps<{
  item?: AboutUsItem | null;
  type: AboutUsType;
}>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

const model = reactive(
  props.item
    ? aboutUsToFormModel(props.item)
    : emptyAboutUsFormModel(props.type),
);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.title, "Введите заголовок хотя бы на одном языке."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = aboutUsToPayload(model, props.item?.id);
    if (props.item) {
      await aboutApi.updateAboutUs({ ...payload, id: props.item.id });
      notify.success("Запись обновлена.");
    } else {
      await aboutApi.addAboutUs(payload);
      notify.success("Запись добавлена.");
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
  <div class="about-us-form">
    <LangSelector v-model="activeLang" />

    <div class="about-us-form__field">
      <p class="about-us-form__label">Изображение</p>
      <ImageUploadField
        v-model="model.imagePath"
        :menu="FILE_MENU.about"
        :type="FILE_TYPE.image"
        choose-label="Выбрать изображение"
        icon="pi pi-image"
        fit="cover"
        alt="Изображение"
        :messages="{
          uploaded: 'Изображение загружено.',
          uploadError: 'Не удалось загрузить изображение.',
          removed: 'Изображение удалено.',
          removeError: 'Не удалось удалить изображение.',
        }"
      />
    </div>

    <LangField
      v-model="model.title"
      :lang="activeLang"
      label="Заголовок"
      required
      id="about-us-title"
    />

    <div class="about-us-form__field">
      <label>Описание</label>
      <Textarea
        v-model="model.description[activeLang]"
        rows="4"
        auto-resize
        placeholder="Описание"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.about-us-form {
  display: flex;
  flex-direction: column;
  gap: $space-md;

  &__label,
  &__field label {
    font-size: 13px;
    font-weight: 500;
    margin: 0;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;

    :deep(.p-textarea) {
      width: 100%;
    }
  }
}
</style>
