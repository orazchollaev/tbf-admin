<script setup lang="ts">
import { reactive, ref } from "vue";
import InputNumber from "primevue/inputnumber";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { aboutApi } from "../api/about.api";
import {
  emptySectionFormModel,
  sectionToFormModel,
  sectionToPayload,
} from "../mappers";
import type { SectionItem } from "../types";
import type { Lang } from "@/shared/types/lang";

const props = defineProps<{ section?: SectionItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

const model = reactive(
  props.section ? sectionToFormModel(props.section) : emptySectionFormModel(),
);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.required(model.name.tk, "Введите название на туркменском."),
    rule.required(model.name.ru, "Введите название на русском."),
    rule.required(model.name.en, "Введите название на английском."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = sectionToPayload(model, props.section?.id);
    if (props.section) {
      await aboutApi.updateSection({ ...payload });
      notify.success("Раздел обновлён.");
    } else {
      await aboutApi.addSection(payload);
      notify.success("Раздел добавлен.");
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
  <div class="section-form">
    <LangSelector v-model="activeLang" />
    <LangField
      v-model="model.name"
      :lang="activeLang"
      label="Название"
      required
      id="section-name"
    />
    <div class="section-form__order">
      <label for="section-order">Порядок</label>
      <InputNumber
        v-model="model.order"
        inputId="section-order"
        :min="0"
        :useGrouping="false"
        showButtons
        fluid
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.section-form {
  display: flex;
  flex-direction: column;
  gap: $space-md;

  &__order {
    display: flex;
    flex-direction: column;
    gap: 4px;

    label {
      font-size: 0.875rem;
      font-weight: 500;
    }
  }
}
</style>
