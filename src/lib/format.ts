import type { AppLocale } from "@/lib/i18n";

export type UnitSystem = "metric" | "imperial";

const METERS_PER_MILE = 1609.344;

export function formatDistance(meters: number, units: UnitSystem, digits = 2): string {
  if (!Number.isFinite(meters) || meters <= 0) {
    return units === "metric" ? "0.00 km" : "0.00 mi";
  }
  const value = units === "metric" ? meters / 1000 : meters / METERS_PER_MILE;
  return `${value.toFixed(digits)} ${units === "metric" ? "km" : "mi"}`;
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatPace(secondsPerKm: number, units: UnitSystem): string {
  if (!Number.isFinite(secondsPerKm) || secondsPerKm <= 0) {
    return "—";
  }
  const adjusted = units === "metric" ? secondsPerKm : secondsPerKm * 1.609344;
  const minutes = Math.floor(adjusted / 60);
  const seconds = Math.round(adjusted % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")} /${units === "metric" ? "km" : "mi"}`;
}

export function formatNumber(value: number, locale: AppLocale, digits = 0): string {
  return new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", {
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatDate(iso: string, locale: AppLocale, withTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function toISODate(date = new Date()): string {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function daysAgoISODate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toISODate(date);
}

export function startOfWeekISO(): string {
  const date = new Date();
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1;
  date.setDate(date.getDate() - diff);
  return toISODate(date);
}

export function kgToDisplay(kg: number, units: UnitSystem): number {
  return units === "metric" ? kg : kg * 2.2046226218;
}

export function displayToKg(value: number, units: UnitSystem): number {
  return units === "metric" ? value : value / 2.2046226218;
}

export function cmToDisplay(cm: number, units: UnitSystem): number {
  return units === "metric" ? cm : cm / 2.54;
}

export function displayToCm(value: number, units: UnitSystem): number {
  return units === "metric" ? value : value * 2.54;
}

export function relativeTime(iso: string, locale: AppLocale): string {
  const then = new Date(iso).getTime();
  const diffMinutes = Math.round((Date.now() - then) / 60_000);
  const label = (minutes: number, hours: number, days: number, justNow: string) =>
    minutes < 1 ? justNow : minutes < 60 ? `${minutes} min` : hours < 24 ? `${hours} h` : `${days} d`;
  void label;
  if (diffMinutes < 1) return locale === "id" ? "baru saja" : "just now";
  if (diffMinutes < 60) return locale === "id" ? `${diffMinutes} mnt lalu` : `${diffMinutes} min ago`;
  const hours = Math.round(diffMinutes / 60);
  if (hours < 24) return locale === "id" ? `${hours} j lalu` : `${hours} h ago`;
  const days = Math.round(hours / 24);
  return locale === "id" ? `${days} hari lalu` : `${days} d ago`;
}
