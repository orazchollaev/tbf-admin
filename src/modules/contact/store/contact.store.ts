import { defineStore } from "pinia";
import { ref } from "vue";
import { contactApi } from "../api/contact.api";
import type { ContactItem, SocialItem } from "../types";

export const useContactStore = defineStore("contact", () => {
  const contact = ref<ContactItem | null>(null);
  const socials = ref<SocialItem[]>([]);
  const loading = ref(false);

  async function loadContact(): Promise<void> {
    loading.value = true;
    try {
      const res = await contactApi.get();
      contact.value = res.data;
    } catch {
      contact.value = null;
    } finally {
      loading.value = false;
    }
  }

  async function saveContact(): Promise<void> {
    if (!contact.value) return;
    await contactApi.update({
      address_tm: contact.value.address_tm,
      address_ru: contact.value.address_ru,
      address_en: contact.value.address_en,
      work_graphic_tm: contact.value.work_graphic_tm,
      work_graphic_ru: contact.value.work_graphic_ru,
      work_graphic_en: contact.value.work_graphic_en,
      phone_number: contact.value.phone_number,
      email: contact.value.email,
      latitude: contact.value.location.latitude,
      longitude: contact.value.location.longitude,
    });
    await loadContact();
  }

  async function loadSocials(): Promise<void> {
    try {
      const res = await contactApi.getSocials();
      socials.value = res.data ?? [];
    } catch {
      socials.value = [];
    }
  }

  async function addSocial(payload: SocialItem): Promise<void> {
    await contactApi.addSocial(payload);
    await loadSocials();
  }

  async function updateSocial(payload: SocialItem): Promise<void> {
    await contactApi.updateSocial(payload);
    await loadSocials();
  }

  async function deleteSocial(id: number): Promise<void> {
    await contactApi.deleteSocial(id);
    await loadSocials();
  }

  return {
    contact,
    socials,
    loading,
    loadContact,
    saveContact,
    loadSocials,
    addSocial,
    updateSocial,
    deleteSocial,
  };
});
