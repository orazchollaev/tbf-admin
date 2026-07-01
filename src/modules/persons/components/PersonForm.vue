<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import SelectButton from "primevue/selectbutton";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import Checkbox from "primevue/checkbox";
import ToggleSwitch from "primevue/toggleswitch";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { pickLocalized } from "@/shared/utils/localized";
import { clubsApi, type ClubDropdownItem } from "@/modules/clubs";
import { personsApi } from "../api/persons.api";
import { emptyFormModel, toFormModel, toPersonPayload } from "../mappers";
import {
  GENDER_OPTIONS,
  ROLE_OPTIONS,
  type Person,
  type PersonFormModel,
  type Lang,
} from "../types";

const props = defineProps<{ person?: Person | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive<PersonFormModel>(
  props.person ? toFormModel(props.person) : emptyFormModel(),
);

const activeLang = ref<Lang>("ru");

const clubs = ref<ClubDropdownItem[]>([]);
const clubPage = ref(1);
const clubLoading = ref(false);
const clubHasMore = ref(true);

async function loadClubs(search?: string, reset = false): Promise<void> {
  if (clubLoading.value) return;

  clubLoading.value = true;

  try {
    if (reset) {
      clubPage.value = 1;
      clubHasMore.value = true;
      clubs.value = [];
    }

    const { data } = await clubsApi.dropdown({
      limit: 20,
      page: clubPage.value,
      lang: "ru",
      ...(search ? { search } : {}),
    });

    const newItems = data ?? [];

    if (reset) {
      clubs.value = newItems;
    } else {
      clubs.value.push(...newItems);
    }

    if (newItems.length < 20) {
      clubHasMore.value = false;
    }
  } finally {
    clubLoading.value = false;
  }
}

let clubFilterTimer: ReturnType<typeof setTimeout> | undefined;
function onClubFilter(event: { value: string }): void {
  clearTimeout(clubFilterTimer);

  clubFilterTimer = setTimeout(() => {
    loadClubs(event.value.trim() || undefined, true);
  }, 350);
}

const clubOptions = computed(() => {
  const opts = clubs.value.map((c) => ({ label: c.name, value: c.id }));
  const pid = props.person?.club_id;
  if (pid && !opts.some((o) => o.value === pid)) {
    opts.unshift({
      label: pickLocalized(
        props.person?.club_name_ru,
        props.person?.club_name_tm,
        props.person?.club_name_en,
      ),
      value: pid,
    });
  }
  return opts;
});

const submitting = ref(false);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.name, "Введите имя хотя бы на одном языке."),
    rule.requiredLang(model.surname, "Введите фамилию хотя бы на одном языке."),
    rule.requiredLang(
      model.patronymic,
      "Введите отчество хотя бы на одном языке.",
    ),
    rule.required(model.birthDate, "Укажите дату рождения."),
    rule.required(model.gender, "Укажите пол."),
    rule.minLen(model.roles, 1, "Выберите хотя бы одну роль."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = toPersonPayload(model);
    if (props.person) {
      await personsApi.update({ ...payload, id: props.person.id });
      notify.success("Персона обновлена.");
    } else {
      await personsApi.add(payload);
      notify.success("Персона добавлена.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить персону.");
  } finally {
    submitting.value = false;
  }
}

function onClubScroll(event: Event): void {
  const el = event.target as HTMLElement;

  const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;

  if (nearBottom && !clubLoading.value && clubHasMore.value) {
    clubPage.value++;
    loadClubs(undefined, false);
  }
}

function onClubsShow() {
  if (clubs.value.length) return;
  loadClubs(undefined, true);
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="person-form">
    <!-- Üstte tek dil seçici -->
    <LangSelector v-model="activeLang" />

    <section class="person-form__section">
      <h3 class="person-form__section-title">Фото</h3>
      <ImageUploadField
        v-model="model.photoPath"
        :menu="FILE_MENU.person"
        :type="FILE_TYPE.image"
        choose-label="Выбрать фото"
        icon="pi pi-user"
        circle
        alt="Предпросмотр фото"
        :messages="{
          uploaded: 'Фото загружено.',
          uploadError: 'Не удалось загрузить фото.',
          removed: 'Фото удалено.',
          removeError: 'Не удалось удалить фото.',
        }"
      />
    </section>

    <!-- Личные данные -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">Личные данные</h3>
      <LangField
        v-model="model.name"
        :lang="activeLang"
        label="Имя"
        required
        id="p-name"
      />
      <LangField
        v-model="model.surname"
        :lang="activeLang"
        label="Фамилия"
        required
        id="p-surname"
      />
      <LangField
        v-model="model.patronymic"
        :lang="activeLang"
        label="Отчество"
        required
        id="p-patr"
      />
    </section>

    <!-- Детали -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">Детали</h3>

      <div class="person-form__field">
        <label for="p-birth"
          >Дата рождения <span class="required">*</span></label
        >
        <DatePicker
          id="p-birth"
          v-model="model.birthDate"
          date-format="yy-mm-dd"
          show-icon
          placeholder="Выберите дату"
        />
      </div>

      <div class="person-form__field">
        <label>Пол <span class="required">*</span></label>
        <SelectButton
          v-model="model.gender"
          :options="GENDER_OPTIONS"
          option-label="label"
          option-value="value"
          aria-label="Пол"
        />
      </div>

      <div class="person-form__field">
        <label for="p-club">Клуб</label>
        <Select
          id="p-club"
          v-model="model.clubId"
          :options="clubOptions"
          option-label="label"
          option-value="value"
          placeholder="Выберите клуб"
          show-clear
          filter
          :reset-filter-on-hide="true"
          append-to="body"
          @filter="onClubFilter"
          @panel-hide="clubPage = 1"
          @show="onClubsShow"
          @scroll="onClubScroll"
        />
      </div>

      <div class="person-form__field">
        <label for="p-fiba">Ссылка FIBA</label>
        <InputText
          id="p-fiba"
          v-model="model.fibaLink"
          placeholder="https://www.fiba.basketball/..."
        />
      </div>
    </section>

    <!-- Статус -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">Статус</h3>
      <div class="person-form__field person-form__toggle-row">
        <ToggleSwitch v-model="model.isDeactivated" input-id="p-deactivated" />
        <label for="p-deactivated" class="person-form__toggle-label">
          {{ model.isDeactivated ? "Деактивирован" : "Активен" }}
        </label>
      </div>
    </section>

    <!-- Роли -->
    <section class="person-form__section">
      <h3 class="person-form__section-title">
        Роли <span class="required">*</span>
      </h3>
      <div class="person-form__roles">
        <div
          v-for="role in ROLE_OPTIONS"
          :key="role.value"
          class="person-form__role"
        >
          <Checkbox
            v-model="model.roles"
            :value="role.value"
            :input-id="`role-${role.value}`"
          />
          <label :for="`role-${role.value}`">{{ role.label }}</label>
        </div>
      </div>
      <small class="person-form__hint"
        >Выберите одну или несколько ролей.</small
      >
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/persons.scss";
</style>
