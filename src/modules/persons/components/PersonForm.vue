<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import SelectButton from "primevue/selectbutton";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import Checkbox from "primevue/checkbox";
import FileUpload, { type FileUploadSelectEvent } from "primevue/fileupload";
import Button from "primevue/button";
import { fileApi, resolveFileUrl } from "@/shared/api";
import { useNotify } from "@/shared/composables/useNotify";
import { useClubsStore, type Club } from "@/modules/clubs";
import { emptyFormModel } from "../mappers";
import {
  GENDER_OPTIONS,
  LANGS,
  ROLE_OPTIONS,
  type Localized,
  type Person,
  type PersonFormModel,
  type Lang,
} from "../types";

const props = defineProps<{ person?: Person | null }>();
// saved: API hazır olunca onSubmit içinde yayılacak (şimdilik kayıt yok).
defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();

// Düzenleme modunda kişi verisinden, değilse boş modelle başla.
const model = reactive<PersonFormModel>(
  props.person
    ? {
        name: { ...props.person.name },
        surname: { ...props.person.surname },
        patronymic: { ...props.person.patronymic },
        birthDate: props.person.birthDate
          ? new Date(props.person.birthDate)
          : null,
        gender: props.person.gender ?? null,
        clubId: props.person.clubId ?? null,
        photoPath: props.person.photoPath ?? null,
        roles: [...props.person.roles],
      }
    : emptyFormModel(),
);

// Aktif dil — çok dilli alanların tümü bu dile göre gösterilir.
const activeLang = ref<Lang>("ru");
const activeLangLabel = computed(
  () => LANGS.find((l) => l.code === activeLang.value)?.label ?? "",
);

/** Bir çok dilli alanın hangi dillerde dolu olduğunu döndürür (chip göstergesi). */
function langStatus(val: Localized) {
  return LANGS.map((l) => ({ ...l, filled: val[l.code].trim() !== "" }));
}
function hasAnyLang(val: Localized): boolean {
  return LANGS.some((l) => val[l.code].trim() !== "");
}

// --- Kulüp seçenekleri (clubs modülünden) ---
const clubsStore = useClubsStore();
onMounted(() => {
  if (!clubsStore.clubs.length) clubsStore.fetchClubs();
});
function clubLabel(c: Club): string {
  return c.name_ru || c.name_tm || c.name_en || `#${c.id}`;
}
const clubOptions = computed(() =>
  clubsStore.clubs.map((c) => ({ label: clubLabel(c), value: c.id })),
);

// --- Fotoğraf yükleme (gerçek API: upload-file, menu=person&type=image) ---
const photoPreview = ref<string | null>(null);
const photoUploading = ref(false);
const photoInputKey = ref(0);
const photoSrc = computed(
  () =>
    photoPreview.value ??
    (model.photoPath ? resolveFileUrl(model.photoPath) : null),
);

async function onPhotoSelect(event: FileUploadSelectEvent): Promise<void> {
  const file = (Array.isArray(event.files) ? event.files[0] : event.files) as
    | File
    | undefined;
  if (!file) return;

  const previous = model.photoPath;
  photoUploading.value = true;
  try {
    const { data } = await fileApi.uploadFile(file, {
      menu: "person",
      type: "image",
    });
    model.photoPath = data.file_path;
    if (photoPreview.value) URL.revokeObjectURL(photoPreview.value);
    photoPreview.value = URL.createObjectURL(file);
    if (previous) fileApi.deleteFile(previous).catch(() => {});
    notify.success("Фото загружено.");
  } catch {
    notify.error("Не удалось загрузить фото.");
  } finally {
    photoUploading.value = false;
  }
}

async function removePhoto(): Promise<void> {
  if (!model.photoPath) return;
  try {
    await fileApi.deleteFile(model.photoPath);
    model.photoPath = null;
    if (photoPreview.value) URL.revokeObjectURL(photoPreview.value);
    photoPreview.value = null;
    photoInputKey.value++;
    notify.info("Фото удалено.");
  } catch {
    notify.error("Не удалось удалить фото.");
  }
}

const submitting = ref(false);

function onSubmit(): void {
  if (!hasAnyLang(model.name)) {
    notify.warn("Введите имя хотя бы на одном языке.");
    return;
  }
  if (!hasAnyLang(model.surname)) {
    notify.warn("Введите фамилию хотя бы на одном языке.");
    return;
  }
  if (!hasAnyLang(model.patronymic)) {
    notify.warn("Введите отчество хотя бы на одном языке.");
    return;
  }
  if (!model.birthDate) {
    notify.warn("Укажите дату рождения.");
    return;
  }
  if (!model.gender) {
    notify.warn("Укажите пол.");
    return;
  }
  if (model.roles.length === 0) {
    notify.warn("Выберите хотя бы одну роль.");
    return;
  }
  // API'ler henüz hazır değil — sadece bilgi toast'ı.
  notify.info("API ещё не готов — сохранение невозможно.");
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="person-form">
    <!-- Üstte tek dil seçici -->
    <div class="person-form__lang">
      <span class="person-form__lang-label">Язык контента</span>
      <SelectButton
        v-model="activeLang"
        :options="LANGS"
        option-label="label"
        option-value="code"
        :allow-empty="false"
        aria-label="Язык контента"
      />
    </div>

    <!-- Личные данные -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">Личные данные</h3>

      <div class="person-form__field">
        <label for="p-name">Имя <span class="required">*</span></label>
        <InputText
          id="p-name"
          v-model="model.name[activeLang]"
          :placeholder="`Имя (${activeLangLabel})`"
        />
        <div class="person-form__lang-status">
          <span
            v-for="s in langStatus(model.name)"
            :key="s.code"
            class="person-form__lang-chip"
            :class="{ 'person-form__lang-chip--filled': s.filled }"
          >
            <i :class="s.filled ? 'pi pi-check' : 'pi pi-minus'" />
            {{ s.code.toUpperCase() }}
          </span>
        </div>
      </div>

      <div class="person-form__field">
        <label for="p-surname">Фамилия <span class="required">*</span></label>
        <InputText
          id="p-surname"
          v-model="model.surname[activeLang]"
          :placeholder="`Фамилия (${activeLangLabel})`"
        />
        <div class="person-form__lang-status">
          <span
            v-for="s in langStatus(model.surname)"
            :key="s.code"
            class="person-form__lang-chip"
            :class="{ 'person-form__lang-chip--filled': s.filled }"
          >
            <i :class="s.filled ? 'pi pi-check' : 'pi pi-minus'" />
            {{ s.code.toUpperCase() }}
          </span>
        </div>
      </div>

      <div class="person-form__field">
        <label for="p-patr">Отчество <span class="required">*</span></label>
        <InputText
          id="p-patr"
          v-model="model.patronymic[activeLang]"
          :placeholder="`Отчество (${activeLangLabel})`"
        />
        <div class="person-form__lang-status">
          <span
            v-for="s in langStatus(model.patronymic)"
            :key="s.code"
            class="person-form__lang-chip"
            :class="{ 'person-form__lang-chip--filled': s.filled }"
          >
            <i :class="s.filled ? 'pi pi-check' : 'pi pi-minus'" />
            {{ s.code.toUpperCase() }}
          </span>
        </div>
      </div>
    </section>

    <!-- Детали -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">Детали</h3>

      <div class="person-form__field">
        <label for="p-birth"
          >Дата рождения <span class="required">*</span></label
        >
        <DatePicker
          id="p-birth"
          v-model="model.birthDate"
          date-format="yy-mm-dd"
          show-icon
          placeholder="Выберите дату"
        />
      </div>

      <div class="person-form__field">
        <label>Пол <span class="required">*</span></label>
        <SelectButton
          v-model="model.gender"
          :options="GENDER_OPTIONS"
          option-label="label"
          option-value="value"
          aria-label="Пол"
        />
      </div>

      <div class="person-form__field">
        <label for="p-club">Клуб</label>
        <Select
          id="p-club"
          v-model="model.clubId"
          :options="clubOptions"
          option-label="label"
          option-value="value"
          placeholder="Выберите клуб"
          show-clear
          filter
          append-to="body"
        />
      </div>
    </section>

    <!-- Роли -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">
        Роли <span class="required">*</span>
      </h3>
      <div class="person-form__roles">
        <div
          v-for="role in ROLE_OPTIONS"
          :key="role.value"
          class="person-form__role"
        >
          <Checkbox
            v-model="model.roles"
            :value="role.value"
            :input-id="`role-${role.value}`"
          />
          <label :for="`role-${role.value}`">{{ role.label }}</label>
        </div>
      </div>
      <small class="person-form__hint"
        >Выберите одну или несколько ролей.</small
      >
    </section>

    <!-- Фото -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">Фото</h3>
      <div class="person-form__photo">
        <div class="person-form__photo-box">
          <img
            v-if="photoSrc"
            :src="photoSrc"
            alt="Предпросмотр фото"
            class="person-form__photo-img"
          />
          <i v-else class="pi pi-user person-form__photo-icon" />
        </div>
        <div class="person-form__photo-actions">
          <FileUpload
            :key="photoInputKey"
            mode="basic"
            :auto="false"
            accept="image/*"
            choose-label="Выбрать фото"
            choose-icon="pi pi-upload"
            custom-upload
            :disabled="photoUploading"
            @select="onPhotoSelect"
          />
          <Button
            v-if="model.photoPath"
            type="button"
            label="Удалить"
            icon="pi pi-trash"
            severity="danger"
            text
            size="small"
            @click="removePhoto"
          />
          <small v-if="photoUploading" class="person-form__hint"
            >Загрузка…</small
          >
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/persons.scss";
</style>
