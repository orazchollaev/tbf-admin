/**
 * Saf gösterim biçimlendiricileri (tarih, görsel kaynağı). Vue/state yok.
 */

import { resolveFileUrl } from "@/shared/api";

/** ISO tarihini "DD.MM.YYYY" yapar. Boşsa "—". */
export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

/** Tarih aralığı: "01.02.2027 — 15.03.2027" ya da "с 01.02.2027". */
export function formatDateRange(
  start?: string | null,
  end?: string | null,
): string {
  if (!start) return "—";
  if (!end) return `с ${formatDate(start)}`;
  return `${formatDate(start)} — ${formatDate(end)}`;
}

/** ISO tarih-saatini "DD.MM.YYYY HH:mm" yapar. */
export function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const date = formatDate(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${date} ${hh}:${min}`;
}

/**
 * Maç aşama adını gösterime çevirir. Düz sıra numarası ("5", "7", "3") olan
 * yerleştirme maçlarını 3.lük maçı gibi Rusça etikete çevirir ("Матч за 5-е
 * место"). Diğer adlar (zaten etiketli / grup harfi) olduğu gibi döner.
 */
export function matchStageName(stageName?: string | null): string {
  if (!stageName) return "";
  const s = stageName.trim();
  if (/^\d+$/.test(s)) return `Матч за ${s}-е место`;
  return stageName;
}

/** Turnuva/görsel yolu: dataURL ise olduğu gibi, değilse tam URL. */
export function tournamentLogoSrc(path?: string | null): string {
  if (!path) return "";
  return path.startsWith("data:") ? path : resolveFileUrl(path);
}
