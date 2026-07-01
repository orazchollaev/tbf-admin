import type { App } from "vue";
import PrimeVue from "primevue/config";
import ToastService from "primevue/toastservice";
import ConfirmationService from "primevue/confirmationservice";
import Aura from "@primeuix/themes/aura";
import { definePreset } from "@primeuix/themes";

import "primeicons/primeicons.css";

const TbfPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: "#e6f6ee",
      100: "#c7ecda",
      200: "#99dcbb",
      300: "#66ca99",
      400: "#33b877",
      500: "#00a755",
      600: "#00934b",
      700: "#00783d",
      800: "#005c2f",
      900: "#004322",
      950: "#002513",
    },
  },
});

export function registerPrimeVue(app: App): void {
  app.use(PrimeVue, {
    theme: {
      preset: TbfPreset,
      options: {
        darkModeSelector: ".app-dark",
        cssLayer: false,
      },
    },
    ripple: true,
  });
  app.use(ToastService);
  app.use(ConfirmationService);
}
