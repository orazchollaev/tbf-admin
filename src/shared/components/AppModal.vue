<script setup lang="ts">
import Dialog from "primevue/dialog";

/**
 * Global modal sarmalayıcı (PrimeVue Dialog üzerine).
 * Üst (header) ve alt (footer) sabit kalır; orta içerik kaydırılabilir.
 *
 * Kullanım:
 *   <AppModal v-model:visible="open" header="Başlık">
 *     ...içerik (kaydırılır)...
 *     <template #footer>...butonlar (sabit)...</template>
 *   </AppModal>
 */
withDefaults(
  defineProps<{
    visible: boolean;
    header?: string;
    width?: string;
  }>(),
  { width: "640px" },
);

defineEmits<{ "update:visible": [value: boolean] }>();
</script>

<template>
  <Dialog
    class="app-modal"
    :visible="visible"
    modal
    :header="header"
    :style="{ width }"
    :breakpoints="{ '640px': '95vw' }"
    dismissable-mask
    @update:visible="$emit('update:visible', $event)"
  >
    <!-- Üst başlık özelleştirmesi (opsiyonel) -->
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>

    <!-- Kaydırılabilir gövde -->
    <slot />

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
</style>
