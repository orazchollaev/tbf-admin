<script setup lang="ts">
import { reactive, ref } from "vue";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import Button from "primevue/button";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { clubsApi } from "../api/clubs.api";
import { emptyFormModel, toClubPayload, toFormModel } from "../mappers";
import {
  SOCIAL_TYPES,
  type Club,
  type Lang,
  type ClubFormModel,
} from "../types";

const props = defineProps<{ club?: Club | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();

// Düzenleme modunda kulüp verisinden, değilse boş modelle başla.
const model = reactive<ClubFormModel>(
  props.club ? toFormModel(props.club) : emptyFormModel(),
);

// Aktif dil — çok dilli alanların tümü bu dile göre gösterilir.
const activeLang = ref<Lang>("ru");

function socialMeta(value: string) {
  return SOCIAL_TYPES.find((t) => t.value === value);
}
function socialIcon(value: string): string {
  return socialMeta(value)?.icon ?? "pi pi-link";
}
function socialLabel(value: string): string {
  return socialMeta(value)?.label ?? value;
}
function socialPlaceholder(value: string): string {
  switch (value) {
    case "phone":
      return "+993 6X XXXXXX";
    case "email":
      return "example@club.tm";
    case "website":
      return "https://...";
    case "instagram":
    case "facebook":
    case "twitter":
    case "tiktok":
    case "telegram":
    case "linkedin":
      return "@имя_пользователя";
    case "whatsapp":
      return "+993 6X XXXXXX";
    case "youtube":
      return "Ссылка на канал";
    default:
      return "Значение";
  }
}

function addSocial(): void {
  model.socials.push({ type: "phone", value: "" });
}

function removeSocial(index: number): void {
  model.socials.splice(index, 1);
}

const submitting = ref(false);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(
      model.name,
      "Введите название клуба хотя бы на одном языке.",
    ),
    rule.required(model.logoPath, "Логотип обязателен."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = toClubPayload(model);
    if (props.club) {
      await clubsApi.update({ ...payload, id: props.club.id });
      notify.success("Клуб обновлён.");
    } else {
      await clubsApi.add(payload);
      notify.success("Клуб добавлен.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить клуб.");
  } finally {
    submitting.value = false;
  }
}

// Aksiyon butonları modal'ın sabit footer'ında; submit & durum dışarıya açılır.
defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="club-form">
    <!-- Üstte tek dil seçici: tüm çok dilli alanlar bu dile göre gösterilir -->
    <LangSelector v-model="activeLang" />

    <!-- Информация о клубе -->
    <section class="club-form__section">
      <h3 class="club-form__section-title">Информация о клубе</h3>

      <!-- Логотип -->
      <section class="club-form__section">
        <h3 class="club-form__section-title">
          Логотип <span class="required">*</span>
        </h3>

        <ImageUploadField
          v-model="model.logoPath"
          :menu="FILE_MENU.team"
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
            <small class="club-form__hint">
              PNG / JPG, рекомендуется квадратное соотношение.
            </small>
          </template>
        </ImageUploadField>
      </section>

      <LangField
        v-model="model.name"
        :lang="activeLang"
        label="Название"
        required
        id="club-name"
      >
        <template #hint>
          <small class="club-form__hint"
            >Заполните хотя бы на одном языке</small
          >
        </template>
      </LangField>

      <LangField
        v-model="model.shortName"
        :lang="activeLang"
        label="Краткое название"
        id="club-short"
      />
      <LangField
        v-model="model.longName"
        :lang="activeLang"
        label="Полное название"
        id="club-long"
      />
    </section>

    <!-- Расположение и детали -->
    <section class="club-form__section">
      <h3 class="club-form__section-title">Расположение и детали</h3>

      <LangField
        v-model="model.location"
        :lang="activeLang"
        label="Расположение"
        id="club-loc"
      />
      <LangField
        v-model="model.trainingHall"
        :lang="activeLang"
        label="Тренировочный зал"
        id="training-hall"
      />

      <div class="club-form__field">
        <label for="founded-date">Год основания</label>
        <DatePicker
          id="founded-date"
          v-model="model.foundedDate"
          view="year"
          date-format="yy"
          show-icon
          placeholder="Выберите год"
        />
      </div>
    </section>

    <!-- Социальные сети -->
    <section class="club-form__section">
      <h3 class="club-form__section-title">Социальные сети</h3>

      <p v-if="model.socials.length === 0" class="club-form__empty">
        Ссылки ещё не добавлены.
      </p>

      <div
        v-for="(social, index) in model.socials"
        :key="index"
        class="club-form__social-row"
      >
        <Select
          v-model="social.type"
          :options="SOCIAL_TYPES"
          option-label="label"
          option-value="value"
          append-to="body"
          class="club-form__social-type"
        >
          <template #value="{ value }">
            <span class="club-form__social-opt">
              <i :class="socialIcon(value)" />
              {{ socialLabel(value) }}
            </span>
          </template>
          <template #option="{ option }">
            <span class="club-form__social-opt">
              <i :class="option.icon" />
              {{ option.label }}
            </span>
          </template>
        </Select>
        <InputText
          v-model="social.value"
          :placeholder="socialPlaceholder(social.type)"
          class="club-form__social-value"
        />
        <Button
          icon="pi pi-trash"
          severity="danger"
          text
          rounded
          aria-label="Удалить"
          @click="removeSocial(index)"
        />
      </div>

      <Button
        type="button"
        label="Добавить ссылку"
        icon="pi pi-plus"
        severity="secondary"
        outlined
        size="small"
        @click="addSocial"
      />
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/clubs.scss";
</style>
