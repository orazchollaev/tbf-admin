<script setup lang="ts">
import FileUpload from "primevue/fileupload";
import Button from "primevue/button";
import {
  useImageUpload,
  type ImageUploadMessages,
} from "@/shared/composables/useImageUpload";

/**
 * Tek resim alanı (logo/foto): önizleme kutusu + FileUpload + sil butonu.
 * Yükleme/silme/önizleme mantığı useImageUpload composable'ından gelir.
 *
 * v-model ile sunucu dosya yolu (string | null) bağlanır.
 */
const model = defineModel<string | null>({ required: true });

const props = withDefaults(
  defineProps<{
    /** Yükleme bölümü (FILE_MENU.*). */
    menu: string;
    /** Dosya türü (FILE_TYPE.*). */
    type: string;
    /** "Выбрать ..." buton etiketi. */
    chooseLabel: string;
    /** Önizleme boşken gösterilecek ikon. */
    icon?: string;
    /** Daire (foto) mı, köşeli (logo) mu. */
    circle?: boolean;
    /** Resim object-fit davranışı. */
    fit?: "cover" | "contain";
    /** Erişilebilirlik için alt metni. */
    alt?: string;
    /** Modüle özgü toast metinleri. */
    messages?: ImageUploadMessages;
  }>(),
  {
    icon: "pi pi-image",
    circle: false,
    fit: "cover",
    alt: "Предпросмотр",
  },
);

const { uploading, inputKey, src, onSelect, remove } = useImageUpload({
  menu: props.menu,
  type: props.type,
  getPath: () => model.value,
  setPath: (path) => {
    model.value = path;
  },
  messages: props.messages,
});
</script>

<template>
  <div class="image-upload">
    <div
      class="image-upload__box"
      :class="{ 'image-upload__box--circle': circle }"
    >
      <img
        v-if="src"
        :src="src"
        :alt="alt"
        class="image-upload__img"
        :style="{ objectFit: fit }"
      />
      <i v-else :class="[icon, 'image-upload__icon']" />
    </div>
    <div class="image-upload__actions">
      <FileUpload
        :key="inputKey"
        mode="basic"
        :auto="false"
        accept="image/*"
        :choose-label="chooseLabel"
        choose-icon="pi pi-upload"
        custom-upload
        :disabled="uploading"
        @select="onSelect"
      />
      <Button
        v-if="model"
        type="button"
        label="Удалить"
        icon="pi pi-trash"
        severity="danger"
        text
        size="small"
        @click="remove"
      />
      <small v-if="uploading" class="image-upload__hint">Загрузка…</small>
      <slot v-else name="hint" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;
@use "@/assets/styles/mixins" as *;

.image-upload {
  @include flex(flex-start, center, $space-lg);

  &__box {
    @include flex-center;
    width: 96px;
    height: 96px;
    flex-shrink: 0;
    border-radius: $radius-md;
    border: 1px dashed $color-border;
    background: $color-bg;
    overflow: hidden;

    &--circle {
      border-radius: 50%;
    }
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__icon {
    font-size: 28px;
    color: $color-text-muted;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: $space-sm;
  }

  &__hint {
    color: $color-text-muted;
    font-size: 12px;
  }
}
</style>
