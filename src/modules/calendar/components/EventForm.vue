<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { calendarApi } from "../api/calendar.api";
import { emptyFormModel, toEventPayload, toFormModel } from "../mappers";
import { EVENT_CATEGORIES } from "../constants";
import type { EventItem, Lang, EventFormModel } from "../types";

const props = defineProps<{ event?: EventItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();

// Düzenleme modunda etkinlik verisinden, değilse boş modelle başla.
const model = reactive<EventFormModel>(
  props.event ? toFormModel(props.event) : emptyFormModel(),
);

// Aktif dil — çok dilli alanların tümü bu dile göre gösterilir.
const activeLang = ref<Lang>("ru");

// Tür seçenekleri aktif dile göre etiketlenir.
const categoryOptions = computed(() =>
  EVENT_CATEGORIES.map((c) => ({ id: c.id, label: c.name[activeLang.value] })),
);

const submitting = ref(false);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(
      model.title,
      "Введите название события хотя бы на одном языке.",
    ),
    rule.required(model.typeId, "Выберите тип события."),
    rule.required(model.date, "Укажите дату события."),
    rule.required(model.time, "Укажите время события."),
    rule.requiredLang(
      model.location,
      "Введите место проведения хотя бы на одном языке.",
    ),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = toEventPayload(model);
    if (props.event) {
      await calendarApi.update({ ...payload, id: props.event.id });
      notify.success("Событие обновлено.");
    } else {
      await calendarApi.add(payload);
      notify.success("Событие добавлено.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить событие.");
  } finally {
    submitting.value = false;
  }
}

// Aksiyon butonları modal'ın sabit footer'ında; submit & durum dışarıya açılır.
defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="event-form">
    <!-- Üstte tek dil seçici: tüm çok dilli alanlar bu dile göre gösterilir -->
    <LangSelector v-model="activeLang" />

    <section class="event-form__section">
      <h3 class="event-form__section-title">Информация о событии</h3>

      <LangField
        v-model="model.title"
        :lang="activeLang"
        label="Название события"
        required
        id="event-title"
      >
        <template #hint>
          <small class="event-form__hint"
            >Заполните хотя бы на одном языке</small
          >
        </template>
      </LangField>

      <div class="event-form__field">
        <label for="event-type">
          Тип события <span class="required">*</span>
        </label>
        <Select
          id="event-type"
          v-model="model.typeId"
          :options="categoryOptions"
          option-label="label"
          option-value="id"
          placeholder="Выберите тип"
          append-to="body"
        />
      </div>

      <div class="event-form__row">
        <div class="event-form__field">
          <label for="event-date">Дата <span class="required">*</span></label>
          <DatePicker
            id="event-date"
            v-model="model.date"
            date-format="dd.mm.yy"
            show-icon
            placeholder="Выберите дату"
          />
        </div>
        <div class="event-form__field">
          <label for="event-time">Время <span class="required">*</span></label>
          <DatePicker
            id="event-time"
            v-model="model.time"
            time-only
            show-icon
            icon-display="input"
            placeholder="Выберите время"
          />
        </div>
      </div>

      <LangField
        v-model="model.location"
        :lang="activeLang"
        label="Место проведения"
        required
        id="event-location"
      />
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/calendar.scss";
</style>
