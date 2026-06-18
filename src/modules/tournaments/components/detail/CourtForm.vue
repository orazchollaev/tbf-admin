<script setup lang="ts">
import { reactive, ref } from "vue";
import Select from "primevue/select";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import { emptyCourtForm, toCourtForm } from "../../mappers";
import {
  COURT_STATUS_OPTIONS,
  type Court,
  type CourtFormModel,
  type Lang,
} from "../../types";

const props = defineProps<{ court?: Court | null }>();
const emit = defineEmits<{ saved: [] }>();

const store = useTournamentStore();
const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive<CourtFormModel>(
  props.court ? toCourtForm(props.court) : emptyCourtForm(),
);
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

async function onSubmit(): Promise<void> {
  if (!validate([rule.requiredLang(model.name, "Введите название площадки.")]))
    return;
  submitting.value = true;
  try {
    await store.saveCourt(model, props.court ?? null);
    notify.success(props.court ? "Площадка обновлена." : "Площадка добавлена.");
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить площадку.");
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
      label="Название"
      required
      id="court-name"
    />
    <LangField
      v-model="model.city"
      :lang="activeLang"
      label="Город"
      id="court-city"
    />
    <LangField
      v-model="model.gym"
      :lang="activeLang"
      label="Зал"
      id="court-gym"
    />
    <LangField
      v-model="model.description"
      :lang="activeLang"
      label="Описание"
      id="court-desc"
    />

    <div class="tournament-form__field">
      <label>Статус</label>
      <Select
        v-model="model.status"
        :options="COURT_STATUS_OPTIONS"
        option-label="label"
        option-value="value"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
