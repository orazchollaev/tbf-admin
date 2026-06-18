<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import Select from "primevue/select";
import MultiSelect from "primevue/multiselect";
import DatePicker from "primevue/datepicker";
import InputText from "primevue/inputtext";
import { personsApi } from "@/modules/persons/api/persons.api";
import { pickLocalized } from "@/shared/utils/localized";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import { emptyMatchForm, toMatchForm, pickName } from "../../mappers";
import {
  STAGE_TYPE_OPTIONS,
  type Match,
  type MatchFormModel,
} from "../../types";

const props = defineProps<{
  match?: Match | null;
  defaultCategoryId?: number | null;
}>();
const emit = defineEmits<{ saved: [] }>();

const store = useTournamentStore();
const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive<MatchFormModel>(
  props.match
    ? toMatchForm(props.match)
    : emptyMatchForm(props.defaultCategoryId ?? null),
);
const submitting = ref(false);

const categoryOptions = computed(() =>
  store.categories.map((c) => ({ value: c.id, label: pickName(c.name) })),
);
const teamOptions = computed(() =>
  store
    .teamsFor(model.categoryId ?? -1)
    .map((t) => ({ value: t.id, label: pickName(t.name) })),
);
const courtOptions = computed(() =>
  store.courts.map((c) => ({ value: c.id, label: pickName(c.name) })),
);

// Kategori değişince geçersiz takım seçimini temizle.
watch(
  () => model.categoryId,
  () => {
    const ids = teamOptions.value.map((o) => o.value);
    if (model.homeTeamId && !ids.includes(model.homeTeamId))
      model.homeTeamId = null;
    if (model.awayTeamId && !ids.includes(model.awayTeamId))
      model.awayTeamId = null;
  },
);

const referees = ref<{ value: number; label: string }[]>([]);
onMounted(async () => {
  try {
    const res = await personsApi.getAll({ limit: 200 });
    referees.value = (res.data.data ?? [])
      .filter((p) => p.referee)
      .map((p) => ({
        value: p.id,
        label:
          `${pickLocalized(p.surname_ru, p.surname_tm, p.surname_en)} ${pickLocalized(p.name_ru, p.name_tm, p.name_en)}`.trim(),
      }));
  } catch {
    referees.value = [];
  }
});

async function onSubmit(): Promise<void> {
  if (
    !validate([
      rule.required(model.categoryId, "Выберите категорию."),
      rule.custom(
        model.homeTeamId !== model.awayTeamId || model.homeTeamId == null,
        "Команды должны различаться.",
      ),
    ])
  )
    return;
  submitting.value = true;
  try {
    await store.saveMatch(model, props.match ?? null);
    notify.success(props.match ? "Матч обновлён." : "Матч добавлен.");
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить матч.");
  } finally {
    submitting.value = false;
  }
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="tournament-form">
    <div class="tournament-form__field">
      <label>Категория <span class="required">*</span></label>
      <Select
        v-model="model.categoryId"
        :options="categoryOptions"
        option-label="label"
        option-value="value"
        placeholder="Выберите категорию"
      />
    </div>

    <div class="tournament-form__row">
      <div class="tournament-form__field">
        <label>Стадия</label>
        <Select
          v-model="model.stageType"
          :options="STAGE_TYPE_OPTIONS"
          option-label="label"
          option-value="value"
        />
      </div>
      <div v-if="model.stageType === 'group'" class="tournament-form__field">
        <label>Группа</label>
        <InputText v-model="model.stageName" placeholder="A" />
      </div>
    </div>

    <div class="tournament-form__row">
      <div class="tournament-form__field">
        <label>Хозяева</label>
        <Select
          v-model="model.homeTeamId"
          :options="teamOptions"
          option-label="label"
          option-value="value"
          placeholder="TBD"
          show-clear
        />
      </div>
      <div class="tournament-form__field">
        <label>Гости</label>
        <Select
          v-model="model.awayTeamId"
          :options="teamOptions"
          option-label="label"
          option-value="value"
          placeholder="TBD"
          show-clear
        />
      </div>
    </div>

    <div class="tournament-form__row">
      <div class="tournament-form__field">
        <label>Площадка</label>
        <Select
          v-model="model.courtId"
          :options="courtOptions"
          option-label="label"
          option-value="value"
          placeholder="Не выбрана"
          show-clear
        />
      </div>
      <div class="tournament-form__field">
        <label>Дата и время</label>
        <DatePicker
          v-model="model.datetime"
          show-time
          hour-format="24"
          show-icon
          date-format="dd.mm.yy"
          placeholder="Выберите"
        />
      </div>
    </div>

    <div class="tournament-form__field">
      <label>Судьи</label>
      <MultiSelect
        v-model="model.refereeIds"
        :options="referees"
        option-label="label"
        option-value="value"
        placeholder="Назначить судей"
        filter
        display="chip"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
