import type { Localized } from "@/shared/types/lang";

/** Etkinlik türü — çok dilli etiket + Tag rengi (PrimeVue severity). */
export interface EventCategory {
  id: number;
  name: Localized;
  severity: "info" | "success" | "warn";
}

export const EVENT_CATEGORIES: EventCategory[] = [
  { id: 1, name: { tk: "Oýun", ru: "Матч", en: "Match" }, severity: "info" },
  {
    id: 2,
    name: { tk: "Türgenleşik", ru: "Тренировка", en: "Training" },
    severity: "success",
  },
  { id: 3, name: { tk: "Çäre", ru: "Событие", en: "Event" }, severity: "warn" },
];

/** id'den etkinlik türünü bulur (yoksa undefined). */
export function findEventCategory(
  id?: number | null,
): EventCategory | undefined {
  return EVENT_CATEGORIES.find((c) => c.id === id);
}
