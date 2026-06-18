<script setup lang="ts">
/**
 * Skor giriş formu (sunum). Sadece girdi toplar ve `save` ile yayar; kazanan
 * belirleme / standings / bracket ilerletme STORE'da yapılır.
 */
import { reactive } from "vue";
import InputNumber from "primevue/inputnumber";
import Checkbox from "primevue/checkbox";
import Select from "primevue/select";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentStore } from "../../store/tournament.store";
import { FORFEIT_TYPE_OPTIONS, type Forfeit, type Match } from "../../types";

const props = defineProps<{ match: Match }>();
const emit = defineEmits<{
  save: [
    payload: {
      homeScore: number | null;
      awayScore: number | null;
      forfeit: Forfeit | null;
    },
  ];
}>();

const store = useTournamentStore();
const { validate } = useFormValidation();

const state = reactive({
  homeScore: props.match.home_score,
  awayScore: props.match.away_score,
  isForfeit: props.match.status === "forfeit",
  forfeitWinner: props.match.forfeit?.winner_team_id ?? null,
  forfeitType: props.match.forfeit?.type ?? "technical",
});

const winnerOptions = [
  {
    value: props.match.home_team_id,
    label: store.teamName(props.match.home_team_id),
  },
  {
    value: props.match.away_team_id,
    label: store.teamName(props.match.away_team_id),
  },
].filter((o) => o.value != null);

function onSubmit(): void {
  if (state.isForfeit) {
    if (!validate([rule.required(state.forfeitWinner, "Выберите победителя.")]))
      return;
    emit("save", {
      homeScore: state.homeScore,
      awayScore: state.awayScore,
      forfeit: {
        winner_team_id: state.forfeitWinner as number,
        type: state.forfeitType,
      },
    });
    return;
  }
  if (
    !validate([
      rule.required(state.homeScore, "Введите счёт хозяев."),
      rule.required(state.awayScore, "Введите счёт гостей."),
    ])
  )
    return;
  emit("save", {
    homeScore: state.homeScore,
    awayScore: state.awayScore,
    forfeit: null,
  });
}

defineExpose({ submit: onSubmit });
</script>

<template>
  <div class="score-entry">
    <div class="score-entry__teams">
      <span>{{ store.teamName(match.home_team_id) }}</span>
      <span class="score-entry__vs">—</span>
      <span>{{ store.teamName(match.away_team_id) }}</span>
    </div>

    <div
      class="score-entry__scores"
      :class="{ 'is-disabled': state.isForfeit }"
    >
      <InputNumber
        v-model="state.homeScore"
        :min="0"
        :disabled="state.isForfeit"
      />
      <span class="score-entry__colon">:</span>
      <InputNumber
        v-model="state.awayScore"
        :min="0"
        :disabled="state.isForfeit"
      />
    </div>

    <div class="score-entry__forfeit">
      <Checkbox v-model="state.isForfeit" :binary="true" input-id="forfeit" />
      <label for="forfeit">Техническое поражение / неявка</label>
    </div>

    <div v-if="state.isForfeit" class="tournament-form__row">
      <div class="tournament-form__field">
        <label>Победитель</label>
        <Select
          v-model="state.forfeitWinner"
          :options="winnerOptions"
          option-label="label"
          option-value="value"
          placeholder="Выберите"
        />
      </div>
      <div class="tournament-form__field">
        <label>Тип</label>
        <Select
          v-model="state.forfeitType"
          :options="FORFEIT_TYPE_OPTIONS"
          option-label="label"
          option-value="value"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../../styles/tournaments.scss";
</style>
