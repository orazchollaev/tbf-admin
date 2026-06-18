<script setup lang="ts">
import { ref, watch } from "vue";
import Dialog from "primevue/dialog";
import Button from "primevue/button";

const props = withDefaults(
  defineProps<{
    visible: boolean;
    header?: string;
    width?: string;
    fullScreen?: boolean;
  }>(),
  { width: "640px", fullScreen: false },
);

defineEmits<{ "update:visible": [value: boolean] }>();

const isFull = ref(props.fullScreen);

watch(
  () => props.visible,
  (open) => {
    if (open) isFull.value = props.fullScreen;
  },
);
</script>

<template>
  <Dialog
    class="app-modal"
    :class="{ 'app-modal--full': isFull }"
    :visible="visible"
    modal
    :draggable="false"
    :style="isFull ? undefined : { width }"
    :breakpoints="isFull ? undefined : { '640px': '95vw' }"
    dismissable-mask
    @update:visible="$emit('update:visible', $event)"
  >
    <!-- Başlık: özel slot veya metin + tam ekran toggle butonu. -->
    <template #header>
      <div class="app-modal__title">
        <slot name="header">{{ header }}</slot>
      </div>
      <Button
        :icon="isFull ? 'pi pi-window-minimize' : 'pi pi-window-maximize'"
        severity="secondary"
        text
        rounded
        size="small"
        :aria-label="isFull ? 'Свернуть' : 'На весь экран'"
        @click="isFull = !isFull"
      />
    </template>

    <!-- Kaydırılabilir gövde -->
    <div style="max-width: 1024px; margin: 0 auto">
      <slot />
    </div>

    <!-- Sabit alt aksiyon alanı -->
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </Dialog>
</template>

<!-- Global (scoped değil): PrimeVue Dialog body'e teleport edilir, bu yüzden
     stiller scope dışından erişmeli. -->
<style lang="scss">
.app-modal.p-dialog {
  max-height: 85vh;
  display: flex;
  flex-direction: column;
}

.app-modal .p-dialog-header,
.app-modal .p-dialog-footer {
  flex-shrink: 0;
}

.app-modal .p-dialog-content {
  flex: 1 1 auto;
  overflow-y: auto;
}

/* Başlık metni boşluğu doldursun; toggle + kapat butonları sağda kalsın. */
.app-modal .app-modal__title {
  flex: 1 1 auto;
  min-width: 0;
  font-weight: 600;
}

/* Tam ekran: viewport'u tamamen doldur, köşe yuvarlaklığı yok. */
.app-modal--full.p-dialog {
  width: 100vw;
  height: 100vh;
  max-height: 100vh;
  margin: 0;
  border-radius: 0;
}
</style>
