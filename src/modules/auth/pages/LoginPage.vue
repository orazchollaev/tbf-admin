<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { AxiosError } from "axios";
import InputText from "primevue/inputtext";
import Password from "primevue/password";
import Button from "primevue/button";
import { useNotify } from "@/shared/composables/useNotify";
import { useAuthStore } from "../store/auth.store";

const authStore = useAuthStore();
const notify = useNotify();
const router = useRouter();
const route = useRoute();

const form = ref({ login: "", password: "" });
const loading = ref(false);

async function onSubmit(): Promise<void> {
  if (!form.value.login || !form.value.password) {
    notify.warn("Пожалуйста, введите имя пользователя и пароль.");
    return;
  }

  loading.value = true;
  try {
    await authStore.login({ ...form.value });
    notify.success("Вход выполнен успешно.");
    const redirect = (route.query.redirect as string) || "/dashboard";
    router.push(redirect);
  } catch (err) {
    const message =
      err instanceof AxiosError && err.response?.status === 401
        ? "Неверное имя пользователя или пароль."
        : "Не удалось войти. Пожалуйста, попробуйте снова.";
    notify.error(message);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="login">
    <form class="login__card" @submit.prevent="onSubmit">
      <div class="login__brand">
        <i class="pi pi-bolt" />
        <span>ФБТ Админ</span>
      </div>
      <h1 class="login__title">Вход в панель управления</h1>

      <div class="login__form">
        <div class="login__field">
          <label for="login">Имя пользователя</label>
          <InputText
            id="login"
            v-model="form.login"
            autocomplete="username"
            placeholder="Имя пользователя"
          />
        </div>

        <div class="login__field">
          <label for="password">Пароль</label>
          <Password
            input-id="password"
            v-model="form.password"
            :feedback="false"
            toggle-mask
            autocomplete="current-password"
            placeholder="Пароль"
          />
        </div>

        <Button
          type="submit"
          label="Войти"
          icon="pi pi-sign-in"
          :loading="loading"
        />
      </div>
    </form>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/login.scss";
</style>
