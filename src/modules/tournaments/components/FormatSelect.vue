<script setup lang="ts">
/**
 * Format seçici + formata özgü yapılandırma. Her kategori kendi formatını
 * kullanır. Otomatik desteklenmeyen formatlarda manuel planlama ipucu gösterir.
 */
import { computed } from "vue";
import Select from "primevue/select";
import Checkbox from "primevue/checkbox";
import InputNumber from "primevue/inputnumber";
import Message from "primevue/message";
import { FORMAT_OPTIONS, type FormatChoice } from "../types";

const model = defineModel<FormatChoice>({ required: true });
const meta = computed(() =>
  FORMAT_OPTIONS.find((f) => f.value === model.value.format),
);

const LEG_OPTIONS = [
  { label: "Один круг", value: 1 },
  { label: "Два круга", value: 2 },
];
</script>

<template>
  <div class="format-select">
    <div class="tournament-form__field">
      <label>Формат</label>
      <Select
        v-model="model.format"
        :options="FORMAT_OPTIONS"
        option-label="label"
        option-value="value"
      />
    </div>

    <div
      v-if="model.format === 'league' || model.format === 'round_robin'"
      class="tournament-form__field"
    >
      <label>Круги</label>
      <Select
        v-model="model.formatConfig.legs"
        :options="LEG_OPTIONS"
        option-label="label"
        option-value="value"
      />
    </div>

    <template v-if="model.format === 'single_elim'">
      <div class="format-select__check">
        <Checkbox
          v-model="model.formatConfig.seeded"
          :binary="true"
          input-id="seeded"
        />
        <label for="seeded">Посев по рейтингу</label>
      </div>
      <div class="format-select__check">
        <Checkbox
          v-model="model.formatConfig.third_place"
          :binary="true"
          input-id="third"
        />
        <label for="third">Матч за 3-е место</label>
      </div>
    </template>

    <template
      v-if="model.format === 'group_stage' || model.format === 'group_playoff'"
    >
      <div class="tournament-form__row">
        <div class="tournament-form__field">
          <label>Групп</label>
          <InputNumber v-model="model.formatConfig.groups" :min="1" />
        </div>
        <div class="tournament-form__field">
          <label>Круги в группе</label>
          <Select
            v-model="model.formatConfig.legs"
            :options="LEG_OPTIONS"
            option-label="label"
            option-value="value"
          />
        </div>
      </div>

      <template v-if="model.format === 'group_playoff'">
        <div class="tournament-form__field">
          <label>Выходят из группы</label>
          <InputNumber
            v-model="model.formatConfig.qualifiers_per_group"
            :min="1"
          />
        </div>
        <div class="format-select__check">
          <Checkbox
            v-model="model.formatConfig.third_place"
            :binary="true"
            input-id="gp-third"
          />
          <label for="gp-third">Матч за 3-е место</label>
        </div>
        <div class="format-select__check">
          <Checkbox
            v-model="model.formatConfig.placement"
            :binary="true"
            input-id="gp-place"
          />
          <label for="gp-place">Матчи за 5-е / 7-е место (2 группы)</label>
        </div>
      </template>
    </template>

    <Message v-if="meta && !meta.auto" severity="info" :closable="false">
      Автогенерация для этого формата пока недоступна — расписание задаётся
      вручную.
    </Message>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
