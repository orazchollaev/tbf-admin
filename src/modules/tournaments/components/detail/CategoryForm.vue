<script setup lang="ts">
import { reactive, ref } from "vue";
import Select from "primevue/select";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import AgeCategorySelect from "../AgeCategorySelect.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import { emptyCategoryForm, toCategoryForm } from "../../mappers";
import {
  GENDER_OPTIONS,
  type Category,
  type CategoryFormModel,
  type Lang,
} from "../../types";

const props = defineProps<{ category?: Category | null }>();
const emit = defineEmits<{ saved: [] }>();

const store = useTournamentStore();
const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive<CategoryFormModel>(
  props.category ? toCategoryForm(props.category) : emptyCategoryForm(),
);
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

async function onSubmit(): Promise<void> {
  if (!validate([rule.requiredLang(model.name, "Введите название категории.")]))
    return;
  submitting.value = true;
  try {
    await store.saveCategory(model, props.category ?? null);
    notify.success(
      props.category ? "Категория обновлена." : "Категория добавлена.",
    );
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить категорию.");
  } finally {
    submitting.value = false;
  }
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="tournament-form">
    <LangSelector v-model="activeLang" />

    <LangField
      v-model="model.name"
      :lang="activeLang"
      label="Название категории"
      required
      id="cat-name"
    >
      <template #hint>
        <small class="tournament-form__hint">Например: «Юноши U18»</small>
      </template>
    </LangField>

    <div class="tournament-form__field">
      <label>Пол</label>
      <Select
        v-model="model.gender"
        :options="GENDER_OPTIONS"
        option-label="label"
        option-value="value"
      />
    </div>

    <div class="tournament-form__field">
      <label>Возрастная категория</label>
      <AgeCategorySelect v-model="model.ageCategoryId" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
