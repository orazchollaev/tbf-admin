<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import DataTable, { type DataTablePageEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import InputText from "primevue/inputtext";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import Popover from "primevue/popover";
import Listbox from "primevue/listbox";
import AppModal from "@/shared/components/AppModal.vue";
import { resolveFileUrl } from "@/shared/api";
import { skeletonRows } from "@/shared/utils/table";
import { useNotify } from "@/shared/composables/useNotify";
import { useCrudList } from "@/shared/composables/useCrudList";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { usePersonsStore } from "../store/persons.store";
import {
  genderLabel,
  pickLocalized,
  pickPersonFullName,
  roleLabel,
  rolesOf,
} from "../mappers";
import PersonForm from "../components/PersonForm.vue";
import {
  ROLE_OPTIONS,
  GENDER_OPTIONS,
  type Person,
  type PersonRole,
  type Gender,
} from "../types";
import { getAge } from "@/shared/utils/getAge.ts";

const personsStore = usePersonsStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

// Rol filtresi — Роли kolon başlığındaki ikon Popover'ı açar.
const selectedRole = ref<PersonRole | null>(null);
const rolePopover = ref<InstanceType<typeof Popover> | null>(null);

function toggleRolePopover(event: Event): void {
  rolePopover.value?.toggle(event);
}

const roleFilterOptions = [{ label: "Все", value: null }, ...ROLE_OPTIONS];

function onRoleChange(): void {
  personsStore.setPersonsRole(selectedRole.value ?? undefined);
  rolePopover.value?.hide();
}

// Cinsiyet filtresi — Пол kolon başlığındaki ikon Popover'ı açar.
const selectedGender = ref<Gender | null>(null);
const genderPopover = ref<InstanceType<typeof Popover> | null>(null);

function toggleGenderPopover(event: Event): void {
  genderPopover.value?.toggle(event);
}

const genderFilterOptions = [{ label: "Все", value: null }, ...GENDER_OPTIONS];

function onGenderChange(): void {
  personsStore.setPersonsGender(selectedGender.value ?? undefined);
  genderPopover.value?.hide();
}

const loadingRows = computed(() => skeletonRows(personsStore.pageSize));

const {
  showForm,
  editing,
  formRef,
  modalHeader,
  openCreate,
  openEdit,
  submitForm,
  onSaved,
  search,
  onSearchInput,
} = useCrudList<Person>({
  createLabel: "Добавить персону",
  editLabel: "Редактировать персону",
  reload: personsStore.fetchPersons,
  onSearch: personsStore.searchPersons,
});

function onPage(event: DataTablePageEvent): void {
  personsStore.setPersonsPage(event.page + 1);
}

function onDelete(person: Person): void {
  confirmDelete({
    header: "Удаление персоны",
    message: `Удалить «${pickPersonFullName(person)}»? Действие необратимо.`,
    onAccept: async () => {
      try {
        await personsStore.removePerson(person.id);
        notify.success("Персона удалена.");
      } catch {
        notify.error("Не удалось удалить персону.");
      }
    },
  });
}

onMounted(() => {
  personsStore.fetchPersons();
});
</script>

<template>
  <section class="persons">
    <div class="persons__header">
      <h2 class="persons__title">Персоны</h2>
      <div class="persons__toolbar">
        <IconField>
          <InputIcon class="pi pi-search" />
          <InputText
            v-model="search"
            placeholder="Поиск персоны..."
            @input="onSearchInput"
          />
        </IconField>
        <Button
          label="Добавить персону"
          icon="pi pi-plus"
          @click="openCreate"
        />
      </div>
    </div>

    <DataTable
      :value="personsStore.initialLoading ? loadingRows : personsStore.persons"
      lazy
      paginator
      :rows="personsStore.pageSize"
      :total-records="personsStore.totalCount"
      :first="(personsStore.page - 1) * personsStore.pageSize"
      data-key="id"
      striped-rows
      scrollable
      @page="onPage"
    >
      <template #empty>
        <div v-if="!personsStore.initialLoading" class="persons__empty">
          <i class="pi pi-inbox" />
          <p>Персоны не найдены.</p>
          <Button
            label="Добавить персону"
            icon="pi pi-plus"
            size="small"
            @click="openCreate"
          />
        </div>
      </template>

      <Column header="Фото" style="width: 64px">
        <template #body="{ data }">
          <Skeleton
            v-if="personsStore.initialLoading"
            shape="circle"
            size="40px"
          />
          <img
            v-else-if="data.image_path"
            :src="resolveFileUrl(data.image_path)"
            alt="photo"
            class="persons__photo-cell"
          />
          <div v-else class="persons__photo-placeholder">
            <i class="pi pi-user" />
          </div>
        </template>
      </Column>

      <Column header="Имя">
        <template #body="{ data }">
          <Skeleton v-if="personsStore.initialLoading" width="70%" />
          <template v-else>
            <span class="persons__name-cell">
              {{ pickLocalized(data.name_ru, data.name_tm, data.name_en) }}
              <span
                v-if="data.is_national"
                class="fi fi-tm persons__flag"
                title="Национальная сборная"
              />
            </span>
          </template>
        </template>
      </Column>

      <Column header="Фамилия">
        <template #body="{ data }">
          <Skeleton v-if="personsStore.initialLoading" width="70%" />
          <template v-else>
            {{
              pickLocalized(data.surname_ru, data.surname_tm, data.surname_en)
            }}
          </template>
        </template>
      </Column>

      <Column header="Дата рождения">
        <template #body="{ data }">
          <Skeleton v-if="personsStore.initialLoading" width="60%" />
          <template v-else>
            {{ data.birthday || "—" }}
            <span v-if="getAge(data.birthday)">
              ({{ getAge(data.birthday) }} лет)
            </span></template
          >
        </template>
      </Column>

      <Column>
        <template #header>
          <span>Пол</span>
          <Button
            :icon="selectedGender ? 'pi pi-filter-fill' : 'pi pi-filter'"
            :severity="selectedGender ? 'primary' : 'secondary'"
            text
            rounded
            size="small"
            aria-label="Фильтр по полу"
            class="persons__roles-filter-btn"
            @click="toggleGenderPopover"
          />
        </template>
        <template #body="{ data }">
          <Skeleton v-if="personsStore.initialLoading" width="50%" />
          <template v-else>{{ genderLabel(data.gender) }}</template>
        </template>
      </Column>

      <Column header="Клуб">
        <template #body="{ data }">
          <Skeleton v-if="personsStore.initialLoading" width="70%" />

          <template v-else>
            <div class="persons__club">
              <img
                v-if="data.club_logo"
                :src="resolveFileUrl(data.club_logo)"
                alt="logo"
                class="persons__club-logo"
              />
              <div v-else class="persons__club-logo-placeholder">
                <i class="pi pi-image" />
              </div>
              {{
                pickLocalized(
                  data.club_name_ru,
                  data.club_name_tm,
                  data.club_name_en,
                )
              }}
            </div>
          </template>
        </template>
      </Column>

      <Column>
        <template #header>
          <span>Роли</span>
          <Button
            :icon="selectedRole ? 'pi pi-filter-fill' : 'pi pi-filter'"
            :severity="selectedRole ? 'primary' : 'secondary'"
            text
            rounded
            size="small"
            aria-label="Фильтр по роли"
            class="persons__roles-filter-btn"
            @click="toggleRolePopover"
          />
        </template>
        <template #body="{ data }">
          <Skeleton v-if="personsStore.initialLoading" width="80%" />
          <div v-else class="persons__roles">
            <Tag
              v-for="role in rolesOf(data)"
              :key="role"
              :value="roleLabel(role)"
              severity="info"
              class="persons__roles-tag"
            />
            <span v-if="rolesOf(data).length === 0">—</span>
          </div>
        </template>
      </Column>

      <Column header="Статус" style="width: 120px">
        <template #body="{ data }">
          <Skeleton
            v-if="personsStore.initialLoading"
            width="80px"
            height="1.5rem"
          />
          <Tag
            v-else
            :value="data.is_deactivated ? 'Деактив.' : 'Активен'"
            :severity="data.is_deactivated ? 'danger' : 'success'"
          />
        </template>
      </Column>

      <Column header="Действия" style="width: 120px">
        <template #body="{ data }">
          <Skeleton
            v-if="personsStore.initialLoading"
            width="80px"
            height="2rem"
          />
          <div v-else class="persons__actions">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              aria-label="Редактировать"
              @click="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              aria-label="Удалить"
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

    <Popover ref="rolePopover">
      <Listbox
        v-model="selectedRole"
        :options="roleFilterOptions"
        option-label="label"
        option-value="value"
        class="persons__roles-filter-list"
        @change="onRoleChange"
      />
    </Popover>

    <Popover ref="genderPopover">
      <Listbox
        v-model="selectedGender"
        :options="genderFilterOptions"
        option-label="label"
        option-value="value"
        class="persons__roles-filter-list"
        @change="onGenderChange"
      />
    </Popover>

    <AppModal v-model:visible="showForm" :header="modalHeader">
      <PersonForm
        v-if="showForm"
        :key="editing?.id ?? 'new'"
        ref="formRef"
        :person="editing"
        @saved="onSaved"
      />

      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="showForm = false"
        />
        <Button
          label="Сохранить"
          icon="pi pi-check"
          :loading="formRef?.submitting"
          @click="submitForm"
        />
      </template>
    </AppModal>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/persons.scss";
</style>
