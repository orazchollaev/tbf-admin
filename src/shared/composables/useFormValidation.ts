import { useNotify } from "@/shared/composables/useNotify";
import { hasAnyLang } from "@/shared/utils/localized";
import type { Localized } from "@/shared/types/lang";

/** Tek bir doğrulama kuralı: geçerli mi + başarısızsa gösterilecek uyarı. */
export interface ValidationRule {
  valid: boolean;
  message: string;
}

/** Sık kullanılan kural üreticileri. `valid` çağrı anında değerden hesaplanır. */
export const rule = {
  /** Çok dilli alan en az bir dilde dolu olmalı. */
  requiredLang: (val: Localized, message: string): ValidationRule => ({
    valid: hasAnyLang(val),
    message,
  }),
  /** Zorunlu alan (null/undefined/boş değil). */
  required: (val: unknown, message: string): ValidationRule => ({
    valid: val !== null && val !== undefined && val !== "",
    message,
  }),
  /** Dizi en az `min` eleman içermeli. */
  minLen: (arr: unknown[], min: number, message: string): ValidationRule => ({
    valid: arr.length >= min,
    message,
  }),
  /** Serbest koşul. */
  custom: (valid: boolean, message: string): ValidationRule => ({
    valid,
    message,
  }),
};

/**
 * Merkezi form doğrulama. Kurallar sırayla kontrol edilir; ilk başarısız kuralda
 * notify.warn ile uyarı gösterilip false döner (mevcut kısa-devre davranışı).
 *
 *   const { validate } = useFormValidation();
 *   if (!validate([ rule.requiredLang(model.name, "..."), ... ])) return;
 */
export function useFormValidation() {
  const notify = useNotify();

  function validate(rules: ValidationRule[]): boolean {
    for (const r of rules) {
      if (!r.valid) {
        notify.warn(r.message);
        return false;
      }
    }
    return true;
  }

  return { validate };
}
