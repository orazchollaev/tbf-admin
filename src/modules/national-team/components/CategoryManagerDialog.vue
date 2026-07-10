<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import Select from "primevue/select";
import AppModal from "@/shared/components/AppModal.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useNationalTeamStore } from "../store/national-team.store";
import type { AddCategoryPayload, NTCategory } from "../types";

const props = defineProps<{ visible: boolean }>();
const emit = defineEmits<{ "update:visible": [value: boolean] }>();

const store = useNationalTeamStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const KIND_OPTIONS = [
  { value: "age", label: "Возрастная" },
  { value: "custom", label: "Своя" },
];

function emptyForm(): AddCategoryPayload {
  return {
    code: "",
    label_tk: "",
    label_ru: "",
    label_en: "",
    kind: "custom",
    sort_order: store.categories.length,
  };
}

const editingId = ref<number | null>(null);
const form = reactive<AddCategoryPayload>(emptyForm());
const saving = ref(false);

const isEditing = computed(() => editingId.value !== null);

function startAdd(): void {
  editingId.value = null;
  Object.assign(form, emptyForm());
}

function startEdit(c: NTCategory): void {
  editingId.value = c.id;
  Object.assign(form, {
    code: c.code,
    label_tk: c.label_tk,
    label_ru: c.label_ru,
    label_en: c.label_en,
    kind: c.kind,
    sort_order: c.sort_order,
  });
}

async function onSubmit(): Promise<void> {
  if (!form.code.trim() || !form.label_ru.trim()) {
    notify.error("Заполните код и название (RU).");
    return;
  }
  saving.value = true;
  try {
    if (isEditing.value && editingId.value !== null) {
      await store.updateCategory({
        ...form,
        id: editingId.value,
        is_active: true,
      });
      notify.success("Категория обновлена.");
    } else {
      await store.addCategory(form);
      notify.success("Категория добавлена.");
    }
    startAdd();
  } catch {
    notify.error("Не удалось сохранить категорию.");
  } finally {
    saving.value = false;
  }
}

function onDeactivate(c: NTCategory): void {
  confirmDelete({
    header: "Деактивировать категорию",
    message: `Скрыть категорию «${c.label_ru || c.code}» из фильтров? Старые записи игроков/тренеров сохранятся.`,
    onAccept: async () => {
      try {
        await store.removeCategory(c.id);
        notify.success("Категория деактивирована.");
        if (editingId.value === c.id) startAdd();
      } catch {
        notify.error("Не удалось деактивировать категорию.");
      }
    },
  });
}

watch(
  () => props.visible,
  (v) => {
    if (v) {
      startAdd();
      store.loadCategories();
    }
  },
);
</script>

<template>
  <AppModal
    :visible="visible"
    header="Категории сборной"
    width="820px"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="cmd">
      <DataTable
        :value="store.categories"
        :loading="store.loadingCategories"
        data-key="id"
        striped-rows
        size="small"
      >
        <template #empty>
          <div class="cmd__empty">Категорий пока нет.</div>
        </template>

        <Column field="code" header="Код" style="width: 110px" />
        <Column header="Название (TK/RU/EN)">
          <template #body="{ data }">
            <span
              >{{ data.label_tk }} / {{ data.label_ru }} /
              {{ data.label_en }}</span
            >
          </template>
        </Column>
        <Column header="Тип" style="width: 110px">
          <template #body="{ data }">
            <span>{{ data.kind === "age" ? "Возрастная" : "Своя" }}</span>
          </template>
        </Column>
        <Column field="sort_order" header="Порядок" style="width: 90px" />
        <Column header="" style="width: 90px">
          <template #body="{ data }">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              aria-label="Изменить"
              @click="startEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              aria-label="Деактивировать"
              @click="onDeactivate(data)"
            />
          </template>
        </Column>
      </DataTable>

      <form class="cmd__form" @submit.prevent="onSubmit">
        <h4 class="cmd__form-title">
          {{ isEditing ? "Изменить категорию" : "Новая категория" }}
        </h4>
        <div class="cmd__form-grid">
          <div class="cmd__field">
            <label>Код</label>
            <InputText v-model="form.code" placeholder="u13" />
          </div>
          <div class="cmd__field">
            <label>Тип</label>
            <Select
              v-model="form.kind"
              :options="KIND_OPTIONS"
              option-label="label"
              option-value="value"
            />
          </div>
          <div class="cmd__field">
            <label>Порядок</label>
            <InputNumber v-model="form.sort_order" :min="0" />
          </div>
          <div class="cmd__field">
            <label>Название (TK)</label>
            <InputText
              v-model="form.label_tk"
              placeholder="Uniwersitet Ýygyndysy"
            />
          </div>
          <div class="cmd__field">
            <label>Название (RU)</label>
            <InputText
              v-model="form.label_ru"
              placeholder="Университетская сборная"
            />
          </div>
          <div class="cmd__field">
            <label>Название (EN)</label>
            <InputText v-model="form.label_en" placeholder="University Team" />
          </div>
        </div>
        <div class="cmd__form-actions">
          <Button
            v-if="isEditing"
            label="Отмена"
            severity="secondary"
            text
            type="button"
            @click="startAdd"
          />
          <Button
            :label="isEditing ? 'Сохранить' : 'Добавить'"
            icon="pi pi-check"
            type="submit"
            :loading="saving"
          />
        </div>
      </form>
    </div>
  </AppModal>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.cmd {
  display: flex;
  flex-direction: column;
  gap: $space-lg;

  &__empty {
    padding: 24px 0;
    text-align: center;
    color: $color-text-muted;
  }

  &__form {
    border-top: 1px solid $color-border;
    padding-top: $space-md;
    display: flex;
    flex-direction: column;
    gap: $space-md;
  }

  &__form-title {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
  }

  &__form-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: $space-md;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 6px;

    label {
      font-size: 0.78rem;
      font-weight: 600;
      color: $color-text-muted;
    }
  }

  &__form-actions {
    display: flex;
    justify-content: flex-end;
    gap: $space-sm;
  }
}
</style>
