<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import Toast from "primevue/toast";
import ConfirmDialog from "primevue/confirmdialog";
import DefaultLayout from "./layouts/DefaultLayout.vue";
import BlankLayout from "./layouts/BlankLayout.vue";

const route = useRoute();

/**
 * Aktif route'un meta.layout değerine göre layout bileşenini seçer.
 * Tanımsızsa 'default' kullanılır. Yeni layout eklemek için buraya ekle.
 */
const layouts = {
  default: DefaultLayout,
  blank: BlankLayout,
};

const layout = computed(() => layouts[route.meta.layout ?? "default"]);
</script>

<template>
  <component :is="layout">
    <RouterView />
  </component>

  <!-- Global bildirim katmanı (useNotify ile beslenir) -->
  <Toast position="top-right" />

  <!-- Global onay diyaloğu (useConfirm ile beslenir) -->
  <ConfirmDialog />
</template>
