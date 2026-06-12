import { http } from "@/shared/api";
import type { Person } from "../types";

/**
 * Persons modülünün HTTP çağrıları.
 * NOT: Backend uçları HENÜZ HAZIR DEĞİL — aşağıdaki yollar tahminîdir, uçlar
 * netleşince güncellenecek. Şu an liste boş (mock) besleniyor ve form kayıt
 * yapmıyor; bu iskelet modülün api/ desenini korumak için hazır bekliyor.
 */
export const personsApi = {
  getAll: () => http.get<Person[]>("/admin/database/get-all-persons"),
  // add, update, remove — uçlar netleşince eklenecek.
};
