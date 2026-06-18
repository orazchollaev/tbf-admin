<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import Select from "primevue/select";
import MultiSelect from "primevue/multiselect";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import { personsApi } from "@/modules/persons/api/persons.api";
import type { Person } from "@/modules/persons/types";
import { pickLocalized } from "@/shared/utils/localized";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import { emptyTeamForm, toTeamForm, pickName } from "../../mappers";
import type { Team, TeamFormModel, RosterMember, Lang } from "../../types";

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

// Kadro persons API'den seçilir (oyuncu / teknik kadro).
const persons = ref<Person[]>([]);
const loadingPersons = ref(false);

function fullName(p: Person): string {
  const surname = pickLocalized(p.surname_ru, p.surname_tm, p.surname_en);
  const name = pickLocalized(p.name_ru, p.name_tm, p.name_en);
  return `${surname} ${name}`.trim();
}

const playerOptions = computed(() =>
  persons.value
    .filter((p) => p.player)
    .map((p) => ({ value: p.id, label: fullName(p) })),
);
const staffOptions = computed(() =>
  persons.value
    .filter((p) => p.coach)
    .map((p) => ({ value: p.id, label: fullName(p) })),
);

// MultiSelect seçili id'leri (person_id) — gönderimde RosterMember'a çevrilir.
const playerIds = ref<number[]>(
  model.players
    .map((m) => m.person_id)
    .filter((id): id is number => id != null),
);
const staffIds = ref<number[]>(
  model.coaches
    .map((m) => m.person_id)
    .filter((id): id is number => id != null),
);

onMounted(async () => {
  loadingPersons.value = true;
  try {
    const res = await personsApi.getAll({ limit: 500 });
    persons.value = res.data.data ?? [];
  } catch {
    persons.value = [];
  } finally {
    loadingPersons.value = false;
  }
});

function toRoster(ids: number[], role: RosterMember["role"]): RosterMember[] {
  return ids.map((id) => {
    const p = persons.value.find((x) => x.id === id);
    return {
      id,
      person_id: id,
      name: p ? fullName(p) : String(id),
      role,
    };
  });
}

async function onSubmit(): Promise<void> {
  if (!validate([rule.requiredLang(model.name, "Введите название команды.")]))
    return;
  model.players = toRoster(playerIds.value, "player");
  model.coaches = toRoster(staffIds.value, "coach");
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

    <div class="tournament-form__field">
      <label>Игроки</label>
      <MultiSelect
        v-model="playerIds"
        :options="playerOptions"
        option-label="label"
        option-value="value"
        :loading="loadingPersons"
        placeholder="Выберите игроков из базы"
        filter
        display="chip"
      />
      <small class="tournament-form__hint"
        >Список загружается из базы персон.</small
      >
    </div>

    <div class="tournament-form__field">
      <label>Технический штаб</label>
      <MultiSelect
        v-model="staffIds"
        :options="staffOptions"
        option-label="label"
        option-value="value"
        :loading="loadingPersons"
        placeholder="Выберите тренеров из базы"
        filter
        display="chip"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
