<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import Select from "primevue/select";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import { emptyTeamForm, toTeamForm, pickName } from "../../mappers";
import type { Team, TeamFormModel, Lang } from "../../types";

const props = defineProps<{ team?: Team | null }>();
const emit = defineEmits<{ saved: [] }>();

const store = useTournamentStore();
const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive<TeamFormModel>(
  props.team ? toTeamForm(props.team) : emptyTeamForm(),
);
const activeLang = ref<Lang>("ru");
const submitting = ref(false);

const categoryOptions = computed(() =>
  store.categories.map((c) => ({ value: c.id, label: pickName(c.name) })),
);

async function onSubmit(): Promise<void> {
  if (!validate([rule.requiredLang(model.name, "Введите название команды.")]))
    return;
  submitting.value = true;
  try {
    await store.saveTeam(model, props.team ?? null);
    notify.success(props.team ? "Команда обновлена." : "Команда добавлена.");
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить команду.");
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
      label="Название команды"
      required
      id="team-name"
    />

    <div class="tournament-form__field">
      <label>Категория</label>
      <Select
        v-model="model.categoryId"
        :options="categoryOptions"
        option-label="label"
        option-value="value"
        placeholder="Не назначена"
        show-clear
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
