<script setup lang="ts">
/**
 * Çevrimdışı görsel seçici — dosyayı dataURL'e çevirip model'e yazar (backend
 * dosya ucu olmadan demo için). Sunum bileşeni; iş mantığı içermez.
 */
import { computed, ref } from "vue";
import Button from "primevue/button";

const props = withDefaults(
  defineProps<{
    chooseLabel?: string;
    alt?: string;
    fit?: "cover" | "contain";
    circle?: boolean;
  }>(),
  {
    chooseLabel: "Выбрать изображение",
    alt: "Предпросмотр",
    fit: "cover",
    circle: false,
  },
);

const model = defineModel<string | null>({ required: true });
const inputRef = ref<HTMLInputElement>();

function choose(): void {
  inputRef.value?.click();
}

function onChange(e: Event): void {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    model.value = String(reader.result);
  };
  reader.readAsDataURL(file);
}

function remove(): void {
  model.value = null;
  if (inputRef.value) inputRef.value.value = "";
}

const fitClass = computed(() =>
  props.fit === "contain" ? "is-contain" : "is-cover",
);
</script>

<template>
  <div class="image-picker">
    <div
      class="image-picker__preview"
      :class="[fitClass, { 'is-circle': circle }]"
    >
      <img v-if="model" :src="model" :alt="alt" />
      <i v-else class="pi pi-image" />
    </div>
    <div class="image-picker__actions">
      <input
        ref="inputRef"
        type="file"
        accept="image/*"
        hidden
        @change="onChange"
      />
      <Button
        :label="chooseLabel"
        icon="pi pi-upload"
        severity="secondary"
        outlined
        size="small"
        @click="choose"
      />
      <Button
        v-if="model"
        label="Удалить"
        icon="pi pi-trash"
        severity="danger"
        text
        size="small"
        @click="remove"
      />
      <slot name="hint" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
