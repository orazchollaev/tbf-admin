<script setup lang="ts">
import SelectButton from "primevue/selectbutton";
import { LANGS, type Lang } from "@/shared/types/lang";

/**
 * Çok dilli formların üstündeki tek dil seçici. Seçilen dil, formdaki tüm
 * çok dilli alanların (LangField) hangi dili gösterdiğini belirler.
 */
const model = defineModel<Lang>({ required: true });
withDefaults(defineProps<{ label?: string }>(), { label: "Язык контента" });
</script>

<template>
  <div class="lang-selector">
    <span class="lang-selector__label">{{ label }}</span>
    <SelectButton
      v-model="model"
      :options="LANGS"
      option-label="label"
      option-value="code"
      :allow-empty="false"
      :aria-label="label"
    />
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.lang-selector {
  @include flex(space-between, center, $space-md);
  flex-wrap: wrap;
  padding-bottom: $space-md;
  border-bottom: 1px solid $color-border;

  &__label {
    font-size: 13px;
    font-weight: 600;
    color: $color-text-muted;
  }
}
</style>
