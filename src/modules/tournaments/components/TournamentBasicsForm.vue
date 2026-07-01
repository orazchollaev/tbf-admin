<script setup lang="ts">
/**
 * Turnuva temel alanları (sunum). Reaktif `model`'i doğrudan günceller;
 * doğrulama/kaydetme üst bileşendedir (create sayfası / overview modal).
 */
import { ref } from "vue";
import InputText from "primevue/inputtext";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import {
  GAME_TYPE_OPTIONS,
  STATUS_OPTIONS,
  type Lang,
  type TournamentFormModel,
} from "../types";

const model = defineModel<TournamentFormModel>({ required: true });
const activeLang = ref<Lang>("ru");
</script>

<template>
  <div class="tournament-form">
    <LangSelector v-model="activeLang" />

    <section class="tournament-form__section">
      <h3 class="tournament-form__section-title">Логотип</h3>
      <ImageUploadField
        v-model="model.imagePath"
        :menu="FILE_MENU.tournament"
        :type="FILE_TYPE.image"
        choose-label="Выбрать логотип"
        icon="pi pi-image"
        alt="Логотип турнира"
        :messages="{
          uploaded: 'Логотип загружен.',
          uploadError: 'Не удалось загрузить логотип.',
          removed: 'Логотип удалён.',
          removeError: 'Не удалось удалить логотип.',
        }"
      />
    </section>

    <section class="tournament-form__section">
      <h3 class="tournament-form__section-title">Основная информация</h3>

      <LangField
        v-model="model.name"
        :lang="activeLang"
        label="Название"
        required
        id="t-name"
      >
        <template #hint>
          <small class="tournament-form__hint"
            >Заполните хотя бы на одном языке</small
          >
        </template>
      </LangField>

      <LangField
        v-model="model.description"
        :lang="activeLang"
        label="Описание"
        id="t-desc"
      />

      <div class="tournament-form__row">
        <div class="tournament-form__field">
          <label for="t-season">Сезон / Год</label>
          <InputText id="t-season" v-model="model.season" placeholder="2027" />
        </div>
        <div class="tournament-form__field">
          <label for="t-game">Тип игры</label>
          <Select
            id="t-game"
            v-model="model.gameType"
            :options="GAME_TYPE_OPTIONS"
            option-label="label"
            option-value="value"
          />
        </div>
      </div>

      <div class="tournament-form__row">
        <div class="tournament-form__field">
          <label for="t-start"
            >Дата начала <span class="required">*</span></label
          >
          <DatePicker
            id="t-start"
            v-model="model.startDate"
            show-icon
            date-format="dd.mm.yy"
            placeholder="Выберите дату"
          />
        </div>
        <div class="tournament-form__field">
          <label for="t-end">Дата окончания</label>
          <DatePicker
            id="t-end"
            v-model="model.endDate"
            show-icon
            date-format="dd.mm.yy"
            placeholder="Можно указать позже"
          />
        </div>
      </div>

      <div class="tournament-form__field">
        <label for="t-status">Статус</label>
        <Select
          id="t-status"
          v-model="model.status"
          :options="STATUS_OPTIONS"
          option-label="label"
          option-value="value"
        />
      </div>
    </section>

    <section class="tournament-form__section">
      <h3 class="tournament-form__section-title">
        Локация <small>(необязательно)</small>
      </h3>
      <p class="tournament-form__note">
        Турнир может проходить в одном зале или по всей стране. Площадки
        добавляются отдельно во вкладке «Площадки».
      </p>

      <LangField
        v-model="model.city"
        :lang="activeLang"
        label="Город"
        id="t-city"
      />
      <LangField
        v-model="model.gym"
        :lang="activeLang"
        label="Спортивный зал"
        id="t-gym"
      />
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
