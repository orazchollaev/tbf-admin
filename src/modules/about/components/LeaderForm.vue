<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import Select from "primevue/select";
import Textarea from "primevue/textarea";
import InputText from "primevue/inputtext";
import LangSelector from "@/shared/components/LangSelector.vue";
import LangField from "@/shared/components/LangField.vue";
import ImageUploadField from "@/shared/components/ImageUploadField.vue";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { FILE_MENU, FILE_TYPE } from "@/shared/constants/files";
import { aboutApi } from "../api/about.api";
import {
  emptyLeaderFormModel,
  leaderToFormModel,
  leaderToPayload,
} from "../mappers";
import { LEADERSHIP_POSITIONS } from "../types";
import type { LeaderItem, SectionItem } from "../types";
import type { Lang } from "@/shared/types/lang";

/** Dropdown önerileri — editable Select ile serbest metin de yazılabilir. */
const POSITION_OPTIONS = LEADERSHIP_POSITIONS.map((p) => p.label);

const props = defineProps<{ leader?: LeaderItem | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const notify = useNotify();
const { validate } = useFormValidation();
const activeLang = ref<Lang>("ru");
const submitting = ref(false);
const sections = ref<SectionItem[]>([]);

const model = reactive(
  props.leader ? leaderToFormModel(props.leader) : emptyLeaderFormModel(),
);

onMounted(async () => {
  try {
    const res = await aboutApi.getSectionsDropdown();
    sections.value = res.data;
  } catch {
    notify.error("Не удалось загрузить разделы.");
  }
});

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.name, "Введите имя хотя бы на одном языке."),
    rule.required(model.position, "Выберите должность."),
    rule.required(model.photoPath, "Фото обязательно."),
    rule.required(model.sectionId, "Выберите раздел."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload = leaderToPayload(
      model,
      props.leader ? props.leader.id : undefined,
    );
    if (props.leader) {
      await aboutApi.updateLeader({ ...payload, id: props.leader.id });
      notify.success("Руководитель обновлён.");
    } else {
      await aboutApi.addLeader(payload);
      notify.success("Руководитель добавлен.");
    }
    emit("saved");
  } catch {
    notify.error("Не удалось сохранить.");
  } finally {
    submitting.value = false;
  }
}

defineExpose({ submit: onSubmit, submitting });
</script>

<template>
  <div class="leader-form">
    <LangSelector v-model="activeLang" />

    <div class="leader-form__field">
      <p class="leader-form__photo-label">
        Фото <span class="required">*</span>
      </p>
      <ImageUploadField
        v-model="model.photoPath"
        :menu="FILE_MENU.about"
        :type="FILE_TYPE.image"
        choose-label="Выбрать фото"
        icon="pi pi-user"
        fit="cover"
        alt="Фото руководителя"
        :messages="{
          uploaded: 'Фото загружено.',
          uploadError: 'Не удалось загрузить фото.',
          removed: 'Фото удалено.',
          removeError: 'Не удалось удалить фото.',
        }"
      />
    </div>

    <LangField
      v-model="model.name"
      :lang="activeLang"
      label="Имя"
      required
      id="leader-name"
    />

    <div class="leader-form__field">
      <label>Должность <span class="required">*</span></label>
      <Select
        v-model="model.position"
        :options="POSITION_OPTIONS"
        editable
        placeholder="Выберите или введите должность"
        append-to="body"
      />
    </div>

    <div class="leader-form__field">
      <label>Раздел <span class="required">*</span></label>
      <Select
        v-model="model.sectionId"
        :options="sections"
        option-label="name"
        option-value="id"
        placeholder="Выберите раздел"
        append-to="body"
      />
    </div>

    <div class="leader-form__field">
      <label>Достижения</label>
      <Textarea
        v-model="model.achievement[activeLang]"
        rows="3"
        auto-resize
        placeholder="Достижения"
      />
    </div>

    <div class="leader-form__field">
      <label>Email</label>
      <InputText
        v-model="model.contacts.emailAddress"
        placeholder="example@mail.com"
      />
    </div>

    <div class="leader-form__field">
      <label>Телефон</label>
      <InputText v-model="model.contacts.phoneNumber" placeholder="+993 ..." />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.leader-form {
  display: flex;
  flex-direction: column;
  gap: $space-md;

  &__photo-label,
  &__field label {
    font-size: 13px;
    font-weight: 500;
    margin: 0;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;

    :deep(.p-textarea),
    :deep(.p-select),
    :deep(.p-inputtext) {
      width: 100%;
    }
  }

  .required {
    color: $color-danger;
  }
}
</style>
