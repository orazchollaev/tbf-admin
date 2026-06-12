/** Auth modülüne özgü tipler. */

export interface LoginPayload {
  login: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}
