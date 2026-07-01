<script setup lang="ts">
import { reactive, ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import Button from "primevue/button";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import TiptapEditor from "../components/TiptapEditor.vue";
import { newsApi } from "../api/news.api";
import { emptyFormModel, toFormModel, toPayload } from "../mappers";
import { NEWS_CATEGORIES, NEWS_STATUSES } from "../types";
import type { Lang } from "@/shared/types/lang";

const router = useRouter();
const route = useRoute();
const notify = useNotify();
const { validate } = useFormValidation();

const editId = computed(() =>
  route.params.id ? Number(route.params.id) : null,
);
const isEdit = computed(() => editId.value !== null);
const pageTitle = computed(() =>
  isEdit.value ? "Редактировать новость" : "Добавить новость",
);

const activeLang = ref<Lang>("ru");
const submitting = ref(false);
const loading = ref(false);

const model = reactive(emptyFormModel());

onMounted(async () => {
  if (!isEdit.value) return;
  loading.value = true;
  try {
    const res = await newsApi.getAll({ limit: 200, page: 1, category: 0 });
    const found = res.data.news.find((n) => n.id === editId.value);
    if (found) {
      Object.assign(model, toFormModel(found));
    } else {
      notify.error("Новость не найдена.");
      router.push({ name: "news" });
    }
  } catch {
    notify.error("Не удалось загрузить новость.");
  } finally {
    loading.value = false;
  }
});

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.title, "Введите заголовок хотя бы на одном языке."),
    rule.required(model.imagePath, "Фото обязательно."),
    rule.required(model.category, "Выберите категорию."),
    rule.required(model.date, "Выберите дату."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = toPayload(model, isEdit.value ? editId.value! : undefined);
    if (isEdit.value) {
      await newsApi.update({ ...payload, id: editId.value! });
      notify.success("Новость обновлена.");
    } else {
      await newsApi.add(payload);
      notify.success("Новость добавлена.");
    }
    router.push({ name: "news" });
  } catch {
    notify.error("Не удалось сохранить новость.");
  } finally {
    submitting.value = false;
  }
}

function onCancel(): void {
  router.push({ name: "news" });
}
</script>

<template>
  <section class="news-form-page">
    <h2 class="news-form-page__title">{{ pageTitle }}</h2>

    <div v-if="loading" class="news-form-page__card">
      <p>Загрузка...</p>
    </div>

    <div v-else class="news-form-page__card">
      <!-- Главное фото — наверху, выделено -->
      <div class="news-form-page__cover">
        <div class="news-form-page__cover-head">
          <i class="pi pi-image" />
          <div>
            <span class="news-form-page__cover-title">
              Главное фото <span style="color: var(--p-red-500)">*</span>
            </span>
            <span class="news-form-page__cover-hint">
              Обложка новости — показывается в списке и на странице
            </span>
          </div>
        </div>
        <ImageUploadField
          v-model="model.imagePath"
          :menu="FILE_MENU.news"
          :type="FILE_TYPE.image"
          choose-label="Выбрать главное фото"
          icon="pi pi-image"
          fit="cover"
          alt="Главное фото новости"
          :messages="{
            uploaded: 'Фото загружено.',
            uploadError: 'Не удалось загрузить фото.',
            removed: 'Фото удалено.',
            removeError: 'Не удалось удалить фото.',
          }"
        />
      </div>

      <LangSelector v-model="activeLang" />

      <div class="news-form-page__row">
        <div class="news-form-page__fields">
          <!-- Мета -->
          <div class="news-form-page__meta">
            <div class="news-form-page__field">
              <label
                >Категория <span style="color: var(--p-red-500)">*</span></label
              >
              <Select
                v-model="model.category"
                :options="[...NEWS_CATEGORIES]"
                option-label="label"
                option-value="id"
                placeholder="Выберите категорию"
                append-to="body"
              />
            </div>
            <div class="news-form-page__field">
              <label>Статус</label>
              <Select
                v-model="model.status"
                :options="[...NEWS_STATUSES]"
                option-label="label"
                option-value="id"
                placeholder="Статус"
                append-to="body"
              />
            </div>
            <div class="news-form-page__field">
              <label>Дата <span style="color: var(--p-red-500)">*</span></label>
              <DatePicker
                v-model="model.date"
                date-format="yy-mm-dd"
                show-icon
                placeholder="Выберите дату"
              />
            </div>
          </div>

          <!-- Заголовок -->
          <LangField
            v-model="model.title"
            :lang="activeLang"
            label="Заголовок"
            required
            id="news-title"
          />

          <!-- Краткое описание -->
          <LangField
            v-model="model.briefDes"
            :lang="activeLang"
            label="Краткое описание"
            id="news-brief"
          />

          <!-- Текст (TipTap) -->
          <TiptapEditor
            v-model="model.description[activeLang]"
            label="Текст новости"
          />
        </div>
      </div>

      <div class="news-form-page__footer">
        <Button label="Отмена" severity="secondary" text @click="onCancel" />
        <Button
          :label="isEdit ? 'Сохранить' : 'Опубликовать'"
          icon="pi pi-check"
          :loading="submitting"
          @click="onSubmit"
        />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/news.scss";
</style>
