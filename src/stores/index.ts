import { createPinia } from "pinia";

/**
 * Uygulama genelinde tek Pinia örneği.
 * Modüllere özgü store'lar kendi klasörlerinde `defineStore` ile tanımlanır;
 * burada sadece root instance üretilir.
 */
export const pinia = createPinia();
