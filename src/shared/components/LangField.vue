<script setup lang="ts">
import { computed } from "vue";
import InputText from "primevue/inputtext";
import { LANGS, type Lang, type Localized } from "@/shared/types/lang";
import { langStatus } from "@/shared/utils/localized";

/**
 * Tek bir çok dilli metin alanı: etiket + aktif dile bağlı InputText + her dil
 * için dolu/boş chip göstergesi. ClubForm ve PersonForm'daki ~30 satırlık
 * tekrarı tek bileşene indirir.
 *
 * Placeholder varsayılan olarak "<label> (<dil adı>)" üretir (mevcut davranış).
 */
const model = defineModel<Localized>({ required: true });

const props = withDefaults(
  defineProps<{
    lang: Lang;
    label: string;
    required?: boolean;
    id?: string;
    placeholder?: string;
  }>(),
  { required: false },
);

const langLabel = computed(
  () => LANGS.find((l) => l.code === props.lang)?.label ?? "",
);
const fieldPlaceholder = computed(
  () => props.placeholder ?? `${props.label} (${langLabel.value})`,
);
const status = computed(() => langStatus(model.value));

function onInput(value: string): void {
  model.value[props.lang] = value;
}
</script>

<template>
  <div class="lang-field">
    <label :for="id">
      {{ label }} <span v-if="required" class="required">*</span>
    </label>
    <InputText
      :id="id"
      :model-value="model[lang]"
      :placeholder="fieldPlaceholder"
      @update:model-value="onInput($event ?? '')"
    />
    <div class="lang-field__status">
      <span
        v-for="s in status"
        :key="s.code"
        class="lang-field__lang"
        :class="{ 'lang-field__lang--filled': s.filled }"
      >
        <span class="lang-field__dot" />
        {{ s.code.toUpperCase() }}
      </span>
      <slot name="hint" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.lang-field {
  display: flex;
  flex-direction: column;
  gap: $space-xs;

  label {
    font-size: 13px;
    font-weight: 500;
  }

  .required {
    color: $color-danger;
  }

  &__status {
    @include flex(flex-start, center, $space-md);
    flex-wrap: wrap;
    margin-top: 2px;
  }

  // Dil doluluk göstergesi: küçük renkli nokta + dil kodu (border/pill yok).
  &__lang {
    @include flex(center, center, 5px);
    font-size: 11px;
    font-weight: 600;
    color: $color-text-muted;

    &--filled {
      color: $color-primary-dark;
    }
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: $color-border;
    flex-shrink: 0;

    .lang-field__lang--filled & {
      background: $color-primary;
    }
  }

  :deep(.p-inputtext) {
    width: 100%;
  }
}
</style>
