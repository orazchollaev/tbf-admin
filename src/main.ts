import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import { pinia } from "./stores";
import { registerPrimeVue } from "./plugins/primevue";
import "./assets/styles/main.scss";

const app = createApp(App);

app.use(pinia);
app.use(router);
registerPrimeVue(app);

app.mount("#app");
