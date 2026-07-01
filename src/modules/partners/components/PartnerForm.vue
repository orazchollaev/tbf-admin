<script setup lang="ts">
import { reactive, ref } from "vue";
import InputText from "primevue/inputtext";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { partnersApi } from "../api/partners.api";
import { emptyFormModel, toPartnerPayload, toFormModel } from "../mappers";
import type { PartnerItem, Lang, PartnerFormModel } from "../types";

const props = defineProps<{ partner?: PartnerItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();

// Düzenleme modunda partner verisinden, değilse boş modelle başla.
const model = reactive<PartnerFormModel>(
  props.partner ? toFormModel(props.partner) : emptyFormModel(),
);

// Aktif dil — çok dilli alanların tümü bu dile göre gösterilir.
const activeLang = ref<Lang>("ru");

function isValidUrl(value: string): boolean {
  try {
    new URL(value.trim());
    return true;
  } catch {
    return false;
  }
}

const submitting = ref(false);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(
      model.name,
      "Введите название партнёра хотя бы на одном языке.",
    ),
    rule.required(model.websiteLink, "Укажите ссылку на сайт."),
    rule.custom(
      isValidUrl(model.websiteLink),
      "Введите корректный URL (например, https://example.com).",
    ),
    rule.required(model.logoPath, "Логотип обязателен."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = toPartnerPayload(model);
    if (props.partner) {
      await partnersApi.update({ ...payload, id: props.partner.id });
      notify.success("Партнёр обновлён.");
    } else {
      await partnersApi.add(payload);
      notify.success("Партнёр добавлен.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить партнёра.");
  } finally {
    submitting.value = false;
  }
}

// Aksiyon butonları modal'ın sabit footer'ında; submit & durum dışarıya açılır.
defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="partner-form">
    <!-- Üstte tek dil seçici: tüm çok dilli alanlar bu dile göre gösterilir -->
    <LangSelector v-model="activeLang" />

    <!-- Логотип -->
    <section class="partner-form__section">
      <h3 class="partner-form__section-title">
        Логотип <span class="required">*</span>
      </h3>

      <ImageUploadField
        v-model="model.logoPath"
        :menu="FILE_MENU.partners"
        :type="FILE_TYPE.image"
        choose-label="Выбрать логотип"
        icon="pi pi-image"
        fit="contain"
        alt="Предпросмотр логотипа"
        :messages="{
          uploaded: 'Логотип загружен.',
          uploadError: 'Не удалось загрузить логотип.',
          removed: 'Логотип удалён.',
          removeError: 'Не удалось удалить логотип.',
        }"
      >
        <template #hint>
          <small class="partner-form__hint">
            PNG / JPG, рекомендуется прозрачный фон.
          </small>
        </template>
      </ImageUploadField>
    </section>

    <!-- Информация о партнёре -->
    <section class="partner-form__section">
      <h3 class="partner-form__section-title">Информация о партнёре</h3>

      <LangField
        v-model="model.name"
        :lang="activeLang"
        label="Название партнёра"
        required
        id="partner-name"
      >
        <template #hint>
          <small class="partner-form__hint"
            >Заполните хотя бы на одном языке</small
          >
        </template>
      </LangField>

      <div class="partner-form__field">
        <label for="partner-site">
          Веб-сайт <span class="required">*</span>
        </label>
        <InputText
          id="partner-site"
          v-model="model.websiteLink"
          placeholder="https://example.com"
        />
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/partners.scss";
</style>
