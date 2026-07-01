<script setup lang="ts">
import { reactive, ref } from "vue";
import InputNumber from "primevue/inputnumber";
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
  emptyAchievementFormModel,
  achievementToFormModel,
  achievementToPayload,
} from "../mappers";
import type { AchievementItem } from "../types";
import type { Lang } from "@/shared/types/lang";

const props = defineProps<{ achievement?: AchievementItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

const model = reactive(
  props.achievement
    ? achievementToFormModel(props.achievement)
    : emptyAchievementFormModel(),
);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.title, "Введите заголовок хотя бы на одном языке."),
    rule.required(model.imagePath, "Фото обязательно."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = achievementToPayload(
      model,
      props.achievement ? props.achievement.id : undefined,
    );
    if (props.achievement) {
      await aboutApi.updateAchievement({
        ...payload,
        id: props.achievement.id,
      });
      notify.success("Достижение обновлено.");
    } else {
      await aboutApi.addAchievement(payload);
      notify.success("Достижение добавлено.");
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
  <div class="achievement-form">
    <LangSelector v-model="activeLang" />

    <div class="achievement-form__field">
      <p class="achievement-form__photo-label">
        Фото <span class="required">*</span>
      </p>
      <ImageUploadField
        v-model="model.imagePath"
        :menu="FILE_MENU.about"
        :type="FILE_TYPE.image"
        choose-label="Выбрать фото"
        icon="pi pi-trophy"
        fit="cover"
        alt="Фото достижения"
        :messages="{
          uploaded: 'Фото загружено.',
          uploadError: 'Не удалось загрузить фото.',
          removed: 'Фото удалено.',
          removeError: 'Не удалось удалить фото.',
        }"
      />
    </div>

    <LangField
      v-model="model.title"
      :lang="activeLang"
      label="Заголовок"
      required
      id="achievement-title"
    />

    <div class="achievement-form__field">
      <label>Год</label>
      <InputNumber
        v-model="model.year"
        :use-grouping="false"
        :min="1900"
        :max="2100"
        placeholder="Год"
      />
    </div>

    <div class="achievement-form__field">
      <label>Описание</label>
      <Textarea
        v-model="model.description[activeLang]"
        rows="3"
        auto-resize
        placeholder="Описание"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.achievement-form {
  display: flex;
  flex-direction: column;
  gap: $space-md;

  &__photo-label,
  &__field label {
    font-size: 13px;
    font-weight: 500;
    margin: 0;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;

    :deep(.p-textarea),
    :deep(.p-inputnumber) {
      width: 100%;
    }
  }

  .required {
    color: $color-danger;
  }
}
</style>
