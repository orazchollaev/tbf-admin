/**
 * Auth token'ının localStorage'da saklanması.
 * Hem axios interceptor'ı hem de auth store buradan okur/yazar; böylece
 * shared katmanı modüllere bağımlı olmadan self-contained kalır.
 */
const TOKEN_KEY = "tbf_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
