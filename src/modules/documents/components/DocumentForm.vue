<script setup lang="ts">
import { reactive, ref } from "vue";
import Select from "primevue/select";
import FileUpload from "primevue/fileupload";
import Button from "primevue/button";
import type { FileUploadSelectEvent } from "primevue/fileupload";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { fileApi } from "@/shared/api";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { documentsApi } from "../api/documents.api";
import { emptyFormModel, toDocumentPayload, toFormModel } from "../mappers";
import { DOCUMENT_CATEGORIES } from "../types";
import type { Document, Lang, DocumentFormModel } from "../types";

const props = defineProps<{ document?: Document | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive<DocumentFormModel>(
  props.document ? toFormModel(props.document) : emptyFormModel(),
);

const activeLang = ref<Lang>("ru");
const uploading = ref(false);
const fileName = ref<string | null>(
  props.document?.file_path?.split("/").pop() ?? null,
);
const inputKey = ref(0);

async function onFileSelect(event: FileUploadSelectEvent): Promise<void> {
  const file = (Array.isArray(event.files) ? event.files[0] : event.files) as
    | File
    | undefined;
  if (!file) return;

  const previous = model.filePath;
  uploading.value = true;
  try {
    const { data } = await fileApi.uploadFile(file, {
      menu: FILE_MENU.documents,
      type: FILE_TYPE.file,
    });
    model.filePath = data.file_path;
    model.size = file.size;
    fileName.value = file.name;
    if (previous) fileApi.deleteFile(previous).catch(() => {});
    notify.success("Файл загружен.");
  } catch {
    notify.error("Не удалось загрузить файл.");
  } finally {
    uploading.value = false;
  }
}

async function removeFile(): Promise<void> {
  const current = model.filePath;
  if (!current) return;
  try {
    await fileApi.deleteFile(current);
    model.filePath = null;
    model.size = null;
    fileName.value = null;
    inputKey.value++;
    notify.info("Файл удалён.");
  } catch {
    notify.error("Не удалось удалить файл.");
  }
}

const submitting = ref(false);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(
      model.name,
      "Введите название документа хотя бы на одном языке.",
    ),
    rule.required(model.category, "Выберите категорию."),
    rule.required(model.filePath, "Выберите файл."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = toDocumentPayload(model);
    if (props.document) {
      await documentsApi.update({ ...payload, id: props.document.id });
      notify.success("Документ обновлён.");
    } else {
      await documentsApi.add(payload);
      notify.success("Документ добавлен.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить документ.");
  } finally {
    submitting.value = false;
  }
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="document-form">
    <LangSelector v-model="activeLang" />

    <section class="document-form__section">
      <div class="document-form__field">
        <label for="document-category"
          >Категория <span class="required">*</span></label
        >
        <Select
          id="document-category"
          v-model="model.category"
          :options="DOCUMENT_CATEGORIES"
          option-label="label"
          option-value="id"
          placeholder="Выберите категорию"
          append-to="body"
        />
      </div>

      <LangField
        v-model="model.name"
        :lang="activeLang"
        label="Название документа"
        required
        id="document-name"
      />

      <div class="document-form__field">
        <label>Файл <span class="required">*</span></label>
        <div class="document-form__file">
          <span v-if="fileName" class="document-form__file-name">
            <i class="pi pi-file" /> {{ fileName }}
          </span>
          <FileUpload
            :key="inputKey"
            mode="basic"
            :auto="false"
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            choose-label="Выбрать файл"
            choose-icon="pi pi-upload"
            custom-upload
            :disabled="uploading"
            @select="onFileSelect"
          />
          <Button
            v-if="model.filePath && !uploading"
            type="button"
            label="Удалить"
            icon="pi pi-trash"
            severity="danger"
            text
            size="small"
            @click="removeFile"
          />
          <small v-if="uploading" class="document-form__hint">Загрузка…</small>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/documents.scss";
</style>
