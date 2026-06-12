<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import SelectButton from "primevue/selectbutton";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import FileUpload, { type FileUploadSelectEvent } from "primevue/fileupload";
import Button from "primevue/button";
import { fileApi, resolveFileUrl } from "@/shared/api";
import { useNotify } from "@/shared/composables/useNotify";
import { clubsApi } from "../api/clubs.api";
import { emptyFormModel, toClubPayload, toFormModel } from "../mappers";
import {
  LANGS,
  SOCIAL_TYPES,
  type Club,
  type Lang,
  type ClubFormModel,
} from "../types";

const props = defineProps<{ club?: Club | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();

// Düzenleme modunda kulüp verisinden, değilse boş modelle başla.
const model = reactive<ClubFormModel>(
  props.club ? toFormModel(props.club) : emptyFormModel(),
);

// Aktif dil — çok dilli alanların tümü bu dile göre gösterilir.
const activeLang = ref<Lang>("ru");
const activeLangLabel = computed(
  () => LANGS.find((l) => l.code === activeLang.value)?.label ?? "",
);

// Ad alanı hangi dillerde dolu — kullanıcıya "en az 1" durumunu görünür kılar.
const nameStatus = computed(() =>
  LANGS.map((l) => ({ ...l, filled: model.name[l.code].trim() !== "" })),
);

// --- Logo yükleme (gerçek API: /admin/file/upload-file, menu=team&type=image) ---
const logoPreview = ref<string | null>(null);
const logoUploading = ref(false);
// FileUpload (basic) kendi iç state'inde seçilen dosya adını tutar; silince
// bu key'i artırıp bileşeni yeniden mount ederek adı da temizliyoruz.
const logoInputKey = ref(0);

// Gösterilecek logo: yeni yüklenen object URL'i öncelikli; yoksa düzenlemede
// mevcut sunucu yolundan (image_path) çözülen URL.
const logoSrc = computed(
  () =>
    logoPreview.value ??
    (model.logoPath ? resolveFileUrl(model.logoPath) : null),
);

async function onLogoSelect(event: FileUploadSelectEvent): Promise<void> {
  const file = (Array.isArray(event.files) ? event.files[0] : event.files) as
    | File
    | undefined;
  if (!file) return;

  const previous = model.logoPath;
  logoUploading.value = true;
  try {
    const { data } = await fileApi.uploadFile(file, {
      menu: "team",
      type: "image",
    });
    model.logoPath = data.file_path;
    if (logoPreview.value) URL.revokeObjectURL(logoPreview.value);
    logoPreview.value = URL.createObjectURL(file);
    // Yeni logo yüklendiyse eskisini sunucudan temizle (best-effort).
    if (previous) fileApi.deleteFile(previous).catch(() => {});
    notify.success("Логотип загружен.");
  } catch {
    notify.error("Не удалось загрузить логотип.");
  } finally {
    logoUploading.value = false;
  }
}

async function removeLogo(): Promise<void> {
  if (!model.logoPath) return;
  try {
    await fileApi.deleteFile(model.logoPath);
    model.logoPath = null;
    if (logoPreview.value) URL.revokeObjectURL(logoPreview.value);
    logoPreview.value = null;
    logoInputKey.value++; // FileUpload'ı sıfırla (dosya adı kalmasın)
    notify.info("Логотип удалён.");
  } catch {
    notify.error("Не удалось удалить логотип.");
  }
}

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
  const hasName = LANGS.some((l) => model.name[l.code].trim() !== "");
  if (!hasName) {
    notify.warn("Введите название клуба хотя бы на одном языке.");
    return;
  }
  if (!model.logoPath) {
    notify.warn("Логотип обязателен.");
    return;
  }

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
    <div class="club-form__lang">
      <span class="club-form__lang-label">Язык контента</span>
      <SelectButton
        v-model="activeLang"
        :options="LANGS"
        option-label="label"
        option-value="code"
        :allow-empty="false"
        aria-label="Язык контента"
      />
    </div>

    <!-- Информация о клубе -->
    <section class="club-form__section">
      <h3 class="club-form__section-title">Информация о клубе</h3>

      <div class="club-form__field">
        <label for="club-name">Название <span class="required">*</span></label>
        <InputText
          id="club-name"
          v-model="model.name[activeLang]"
          :placeholder="`Название (${activeLangLabel})`"
        />
        <div class="club-form__lang-status">
          <span
            v-for="s in nameStatus"
            :key="s.code"
            class="club-form__lang-chip"
            :class="{ 'club-form__lang-chip--filled': s.filled }"
          >
            <i :class="s.filled ? 'pi pi-check' : 'pi pi-minus'" />
            {{ s.code.toUpperCase() }}
          </span>
          <small class="club-form__hint"
            >Заполните хотя бы на одном языке</small
          >
        </div>
      </div>

      <div class="club-form__field">
        <label for="club-short">Краткое название</label>
        <InputText
          id="club-short"
          v-model="model.shortName[activeLang]"
          :placeholder="`Краткое название (${activeLangLabel})`"
        />
      </div>

      <div class="club-form__field">
        <label for="club-long">Полное название</label>
        <InputText
          id="club-long"
          v-model="model.longName[activeLang]"
          :placeholder="`Полное название (${activeLangLabel})`"
        />
      </div>
    </section>

    <!-- Расположение и детали -->
    <section class="club-form__section">
      <h3 class="club-form__section-title">Расположение и детали</h3>

      <div class="club-form__field">
        <label for="club-loc">Расположение</label>
        <InputText
          id="club-loc"
          v-model="model.location[activeLang]"
          :placeholder="`Расположение (${activeLangLabel})`"
        />
      </div>

      <div class="club-form__field">
        <label for="training-hall">Тренировочный зал</label>
        <InputText
          id="training-hall"
          v-model="model.trainingHall[activeLang]"
          :placeholder="`Тренировочный зал (${activeLangLabel})`"
        />
      </div>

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

    <!-- Логотип -->
    <section class="club-form__section">
      <h3 class="club-form__section-title">
        Логотип <span class="required">*</span>
      </h3>

      <div class="club-form__logo">
        <div class="club-form__logo-box">
          <img
            v-if="logoSrc"
            :src="logoSrc"
            alt="Предпросмотр логотипа"
            class="club-form__logo-img"
          />
          <i v-else class="pi pi-image club-form__logo-icon" />
        </div>
        <div class="club-form__logo-actions">
          <FileUpload
            :key="logoInputKey"
            mode="basic"
            :auto="false"
            accept="image/*"
            choose-label="Выбрать логотип"
            choose-icon="pi pi-upload"
            custom-upload
            :disabled="logoUploading"
            @select="onLogoSelect"
          />
          <Button
            v-if="model.logoPath"
            type="button"
            label="Удалить"
            icon="pi pi-trash"
            severity="danger"
            text
            size="small"
            @click="removeLogo"
          />
          <small v-if="logoUploading" class="club-form__hint">Загрузка…</small>
          <small v-else class="club-form__hint">
            PNG / JPG, рекомендуется квадратное соотношение.
          </small>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/clubs.scss";
</style>
