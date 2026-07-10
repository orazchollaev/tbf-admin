<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import AppModal from "@/shared/components/AppModal.vue";
import LangSelector from "@/shared/components/LangSelector.vue";
import { useNotify } from "@/shared/composables/useNotify";
import { useConfirmDelete } from "@/shared/composables/useConfirmDelete";
import { useContactStore } from "../store/contact.store";
import { SOCIAL_PLATFORMS } from "../types";
import type { SocialItem } from "../types";
import type { Lang } from "@/shared/types/lang";
import type {
  YMapsMap,
  YMapsPlacemark,
  YMapsEvent,
} from "@/shared/types/yandex-maps";

const store = useContactStore();
const notify = useNotify();
const { confirmDelete } = useConfirmDelete();

const isEdit = ref(false);
const activeLang = ref<Lang>("ru");
const showSocialModal = ref(false);
const isEditSocial = ref(false);
const savingSocial = ref(false);

const socialForm = ref<SocialItem>({ image_path: "", link: "", name: "" });

// Computed: address + work_graphic for active lang
const currentAddress = computed<string>({
  get: () =>
    store.contact
      ? ((store.contact[
          `address_${activeLang.value === "tk" ? "tm" : activeLang.value}` as keyof typeof store.contact
        ] as string) ?? "")
      : "",
  set: (v) => {
    if (!store.contact) return;
    (store.contact[
      `address_${activeLang.value === "tk" ? "tm" : activeLang.value}` as keyof typeof store.contact
    ] as unknown as string) = v;
  },
});

const currentWorkGraphic = computed<string>({
  get: () =>
    store.contact
      ? ((store.contact[
          `work_graphic_${activeLang.value === "tk" ? "tm" : activeLang.value}` as keyof typeof store.contact
        ] as string) ?? "")
      : "",
  set: (v) => {
    if (!store.contact) return;
    (store.contact[
      `work_graphic_${activeLang.value === "tk" ? "tm" : activeLang.value}` as keyof typeof store.contact
    ] as unknown as string) = v;
  },
});

// Social platform meta
function platformMeta(name: string) {
  return SOCIAL_PLATFORMS.find((p) => p.key === name) ?? null;
}
function platformIcon(name: string): string {
  return platformMeta(name)?.icon ?? "pi pi-link";
}
function platformColor(name: string): string {
  return platformMeta(name)?.color ?? "#999";
}

// Social modal
function openAddSocial(): void {
  isEditSocial.value = false;
  socialForm.value = {
    image_path: "",
    link: "",
    name: SOCIAL_PLATFORMS[0]!.key,
  };
  showSocialModal.value = true;
}
function openEditSocial(item: SocialItem): void {
  isEditSocial.value = true;
  socialForm.value = { ...item };
  showSocialModal.value = true;
}
function closeSocialModal(): void {
  showSocialModal.value = false;
}
function selectPlatform(key: string): void {
  if (isEditSocial.value) return;
  socialForm.value.name = key;
  socialForm.value.image_path = platformIcon(key);
}

async function saveSocial(): Promise<void> {
  if (!socialForm.value.link.trim()) {
    notify.warn("Введите ссылку.");
    return;
  }
  savingSocial.value = true;
  try {
    const payload: SocialItem = {
      ...socialForm.value,
      image_path: platformIcon(socialForm.value.name),
    };
    if (isEditSocial.value) {
      await store.updateSocial(payload);
      notify.success("Обновлено.");
    } else {
      await store.addSocial(payload);
      notify.success("Добавлено.");
    }
    closeSocialModal();
  } catch {
    notify.error("Не удалось сохранить.");
  } finally {
    savingSocial.value = false;
  }
}

function onDeleteSocial(item: SocialItem): void {
  confirmDelete({
    header: `Удалить ${item.name}?`,
    message: "Действие необратимо.",
    onAccept: async () => {
      try {
        await store.deleteSocial(item.id!);
        notify.success("Удалено.");
      } catch {
        notify.error("Не удалось удалить.");
      }
    },
  });
}

// Contact save
async function saveContact(): Promise<void> {
  try {
    await store.saveContact();
    notify.success("Контакты сохранены.");
    isEdit.value = false;
  } catch {
    notify.error("Не удалось сохранить.");
  }
}

// Yandex Maps
let map: YMapsMap | null = null;
let placemark: YMapsPlacemark | null = null;

function loadYandexMaps(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.ymaps) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://api-maps.yandex.ru/2.1/?lang=ru_RU";
    script.async = true;
    script.onload = () => window.ymaps.ready(() => resolve());
    script.onerror = () => reject("Yandex Maps load error");
    document.head.appendChild(script);
  });
}

async function initMap(): Promise<void> {
  await loadYandexMaps();
  if (!store.contact) return;

  const { latitude, longitude } = store.contact.location;

  map = new window.ymaps.Map("contact-gmap", {
    center: [latitude, longitude],
    zoom: 12,
  });

  placemark = new window.ymaps.Placemark(
    [latitude, longitude],
    {},
    { draggable: false },
  );
  map.geoObjects.add(placemark);

  placemark.events.add("dragend", () => {
    if (!isEdit.value || !store.contact || !placemark) return;
    const coords = placemark.geometry.getCoordinates();
    store.contact.location.latitude = coords[0];
    store.contact.location.longitude = coords[1];
  });

  map.events.add("click", (e: YMapsEvent) => {
    if (!isEdit.value || !store.contact || !placemark) return;
    const coords = e.get("coords");
    store.contact.location.latitude = coords[0];
    store.contact.location.longitude = coords[1];
    placemark.geometry.setCoordinates(coords);
  });
}

function setMapEditable(editable: boolean): void {
  if (!placemark) return;
  placemark.options.set("draggable", editable);
}

onMounted(async () => {
  await store.loadContact();
  await store.loadSocials();
  await nextTick();
  await initMap();
});

onBeforeUnmount(() => {
  map?.destroy();
});
</script>

<template>
  <section class="contact-page">
    <div class="contact-page__header">
      <h2 class="contact-page__title">Контакты</h2>
      <div class="contact-page__actions">
        <template v-if="!isEdit">
          <Button
            label="Редактировать"
            icon="pi pi-pencil"
            @click="
              () => {
                isEdit = true;
                setMapEditable(true);
              }
            "
          />
        </template>
        <template v-else>
          <Button
            label="Отмена"
            severity="secondary"
            text
            @click="
              () => {
                isEdit = false;
                setMapEditable(false);
                store.loadContact();
              }
            "
          />
          <Button label="Сохранить" icon="pi pi-check" @click="saveContact" />
        </template>
      </div>
    </div>

    <div
      v-if="store.loading"
      style="padding: 2rem; color: var(--p-text-muted-color)"
    >
      Загрузка...
    </div>

    <template v-else-if="store.contact">
      <LangSelector v-model="activeLang" />

      <div class="contact-page__grid">
        <!-- Contact info card -->
        <div class="contact-page__card">
          <div class="contact-page__card-title">Контактная информация</div>

          <div class="contact-page__field">
            <label><i class="pi pi-map-marker" /> Адрес</label>
            <InputText
              v-model="currentAddress"
              :readonly="!isEdit"
              :variant="isEdit ? 'outlined' : 'filled'"
              placeholder="Адрес"
            />
          </div>

          <div class="contact-page__field">
            <label><i class="pi pi-phone" /> Телефон</label>
            <InputText
              v-model="store.contact.phone_number"
              :readonly="!isEdit"
              :variant="isEdit ? 'outlined' : 'filled'"
              placeholder="Телефон"
            />
          </div>

          <div class="contact-page__field">
            <label><i class="pi pi-envelope" /> Email</label>
            <InputText
              v-model="store.contact.email"
              :readonly="!isEdit"
              :variant="isEdit ? 'outlined' : 'filled'"
              placeholder="Email"
            />
          </div>

          <div class="contact-page__field">
            <label><i class="pi pi-clock" /> Часы работы</label>
            <Textarea
              v-model="currentWorkGraphic"
              :readonly="!isEdit"
              :variant="isEdit ? 'outlined' : 'filled'"
              rows="4"
              auto-resize
              placeholder="График работы"
            />
          </div>
        </div>

        <!-- Social networks card -->
        <div class="contact-page__card">
          <div class="contact-page__social-header">
            <div class="contact-page__card-title">Социальные сети</div>
            <Button
              label="Добавить"
              icon="pi pi-plus"
              size="small"
              outlined
              @click="openAddSocial"
            />
          </div>

          <DataTable :value="store.socials" data-key="id" :show-headers="false">
            <template #empty>
              <p style="color: var(--p-text-muted-color); font-size: 13px">
                Социальные сети не добавлены.
              </p>
            </template>

            <Column style="width: 48px">
              <template #body="{ data }">
                <div
                  class="social-icon-wrap"
                  :style="{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: platformColor(data.name) + '18',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                  }"
                >
                  <i
                    :class="platformIcon(data.name)"
                    :style="{ color: platformColor(data.name) }"
                  />
                </div>
              </template>
            </Column>

            <Column>
              <template #body="{ data }">
                <div style="font-weight: 600; font-size: 14px">
                  {{ data.name }}
                </div>
                <div style="font-size: 12px; color: var(--p-text-muted-color)">
                  {{ data.link }}
                </div>
              </template>
            </Column>

            <Column style="width: 80px">
              <template #body="{ data }">
                <div class="contact-page__social-actions">
                  <Button
                    icon="pi pi-pencil"
                    severity="secondary"
                    text
                    rounded
                    size="small"
                    @click="openEditSocial(data)"
                  />
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    text
                    rounded
                    size="small"
                    @click="onDeleteSocial(data)"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </div>
      </div>

      <!-- Map card -->
      <div class="contact-page__map-card">
        <div class="contact-page__card-title">
          Карта
          <span
            v-if="isEdit"
            style="
              font-size: 12px;
              font-weight: 400;
              color: var(--p-text-muted-color);
              margin-left: 8px;
            "
          >
            Кликните на карте или перетащите метку для изменения координат
          </span>
        </div>
        <div id="contact-gmap" class="contact-page__map" />
      </div>
    </template>

    <!-- Social Modal -->
    <AppModal
      v-model:visible="showSocialModal"
      :header="
        isEditSocial
          ? 'Редактировать социальную сеть'
          : 'Добавить социальную сеть'
      "
      width="480px"
    >
      <div class="social-form">
        <div class="social-form__field">
          <label>Платформа</label>
          <div class="social-form__platform-grid">
            <div
              v-for="p in SOCIAL_PLATFORMS"
              :key="p.key"
              class="social-form__platform-option"
              :class="{
                'social-form__platform-option--active':
                  socialForm.name === p.key,
                'social-form__platform-option--disabled':
                  isEditSocial && socialForm.name !== p.key,
              }"
              @click="selectPlatform(p.key)"
            >
              <div
                class="social-form__platform-icon"
                :style="{ background: p.color + '20', color: p.color }"
              >
                <i :class="p.icon" />
              </div>
              <span>{{ p.label }}</span>
            </div>
          </div>
        </div>

        <div class="social-form__field">
          <label>Ссылка или имя пользователя</label>
          <InputText
            v-model="socialForm.link"
            placeholder="@username или https://..."
            @keyup.enter="saveSocial"
          />
        </div>
      </div>

      <template #footer>
        <Button
          label="Отмена"
          severity="secondary"
          text
          @click="closeSocialModal"
        />
        <Button
          :label="isEditSocial ? 'Обновить' : 'Добавить'"
          icon="pi pi-check"
          :loading="savingSocial"
          @click="saveSocial"
        />
      </template>
    </AppModal>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/contact.scss";
</style>
