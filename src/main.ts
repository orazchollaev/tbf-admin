import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import { pinia } from "./stores";
import { registerPrimeVue } from "./plugins/primevue";
import "./assets/styles/main.scss";
import "flag-icons/css/flag-icons.min.css";

const app = createApp(App);

app.use(pinia);
app.use(router);
registerPrimeVue(app);

app.mount("#app");
