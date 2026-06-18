<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import Button from "primevue/button";
import { useNotify } from "@/shared/composables/useNotify";
import {
  useFormValidation,
  rule,
} from "@/shared/composables/useFormValidation";
import { useTournamentsStore } from "../store/tournaments.store";
import TournamentBasicsForm from "../components/TournamentBasicsForm.vue";
import { emptyTournamentForm, fromTournamentForm } from "../mappers";

const router = useRouter();
const store = useTournamentsStore();
const notify = useNotify();
const { validate } = useFormValidation();

const model = reactive(emptyTournamentForm());
const submitting = ref(false);

async function onSubmit(): Promise<void> {
  const valid = validate([
    rule.requiredLang(model.name, "Введите название хотя бы на одном языке."),
    rule.required(model.startDate, "Укажите дату начала."),
  ]);
  if (!valid) return;

  submitting.value = true;
  try {
    const created = await store.createTournament(fromTournamentForm(model));
    notify.success("Турнир создан.");
    router.push({ name: "tournament-detail", params: { id: created.id } });
  } catch {
    notify.error("Не удалось создать турнир.");
  } finally {
    submitting.value = false;
  }
}

function onCancel(): void {
  router.push({ name: "tournaments" });
}
</script>

<template>
  <section class="tournament-create">
    <div class="tournament-create__head">
      <Button
        icon="pi pi-arrow-left"
        severity="secondary"
        text
        rounded
        aria-label="Назад"
        @click="onCancel"
      />
      <h2 class="tournament-create__title">Новый турнир</h2>
    </div>

    <div class="tournament-create__body">
      <TournamentBasicsForm v-model="model" />
    </div>

    <div class="tournament-create__footer">
      <Button label="Отмена" severity="secondary" text @click="onCancel" />
      <Button
        label="Создать турнир"
        icon="pi pi-check"
        :loading="submitting"
        @click="onSubmit"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "../styles/tournaments.scss";
</style>
