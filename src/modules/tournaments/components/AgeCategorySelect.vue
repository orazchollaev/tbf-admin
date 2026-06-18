<script setup lang="ts">
/**
 * Dinamik yaş kategorisi seçici — listeden seç veya yenisini ekle (federasyon
 * istediği kadar kategori tanımlayabilir). Ekleme store aksiyonuyla yapılır.
 */
import { computed, reactive, ref } from "vue";
import Select from "primevue/select";
import Button from "primevue/button";
import InputNumber from "primevue/inputnumber";
import AppModal from "@/shared/components/AppModal.vue";
import LangField from "@/shared/components/LangField.vue";
import LangSelector from "@/shared/components/LangSelector.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { emptyLocalized } from "@/shared/utils/localized";
import { useTournamentStore } from "../store/tournament.store";
import { pickName } from "../mappers";
import { AGE_KIND_OPTIONS, type AgeCategoryKind, type Lang } from "../types";

const model = defineModel<number | null>({ required: true });
const store = useTournamentStore();
const notify = useNotify();
const { validate } = useFormValidation();

const options = computed(() =>
  store.ageCategories.map((a) => ({ value: a.id, label: pickName(a.label) })),
);

const showAdd = ref(false);
const lang = ref<Lang>("ru");
const form = reactive({
  label: emptyLocalized(),
  kind: "under" as AgeCategoryKind,
  from: null as number | null,
  to: null as number | null,
});

function resetForm(): void {
  form.label = emptyLocalized();
  form.kind = "under";
  form.from = null;
  form.to = null;
}

async function createAge(): Promise<void> {
  if (!validate([rule.requiredLang(form.label, "Введите название категории.")]))
    return;
  try {
    const created = await store.addAgeCategory({
      label: form.label,
      kind: form.kind,
      birth_year_from: form.from,
      birth_year_to: form.to,
    });
    model.value = created.id;
    notify.success("Возрастная категория добавлена.");
    showAdd.value = false;
    resetForm();
  } catch {
    notify.error("Не удалось добавить категорию.");
  }
}
</script>

<template>
  <div class="age-select">
    <Select
      v-model="model"
      :options="options"
      option-label="label"
      option-value="value"
      placeholder="Не выбрано"
      show-clear
      class="age-select__input"
    />
    <Button
      icon="pi pi-plus"
      severity="secondary"
      outlined
      aria-label="Добавить категорию"
      @click="showAdd = true"
    />

    <AppModal
      v-model:visible="showAdd"
      header="Новая возрастная категория"
      width="440px"
    >
      <div class="tournament-form">
        <LangSelector v-model="lang" />
        <LangField
          v-model="form.label"
          :lang="lang"
          label="Название"
          required
          id="age-label"
        >
          <template #hint>
            <small class="tournament-form__hint">U18, 2010-2012, и т.д.</small>
          </template>
        </LangField>

        <div class="tournament-form__field">
          <label>Тип</label>
          <Select
            v-model="form.kind"
            :options="AGE_KIND_OPTIONS"
            option-label="label"
            option-value="value"
          />
        </div>

        <div v-if="form.kind === 'birth_range'" class="tournament-form__row">
          <div class="tournament-form__field">
            <label>Год с</label>
            <InputNumber v-model="form.from" :use-grouping="false" />
          </div>
          <div class="tournament-form__field">
            <label>Год по</label>
            <InputNumber v-model="form.to" :use-grouping="false" />
          </div>
        </div>
      </div>

      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showAdd = false"
        />
        <Button label="Добавить" icon="pi pi-check" @click="createAge" />
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
