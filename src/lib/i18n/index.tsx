import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, { type TFunction } from "i18next";
import { initReactI18next } from "react-i18next";
import { useEffect, useState, type ReactNode } from "react";

import { en } from "./locales/en";
import { id } from "./locales/id";

const STORAGE_KEY = "sehatku.locale";
const namespaces = Object.keys(en);

export type AppLocale = "id" | "en";

export function deviceLocale(): AppLocale {
  try {
    const raw =
      typeof navigator !== "undefined" && navigator.language
        ? navigator.language
        : new Intl.DateTimeFormat().resolvedOptions().locale;
    return raw.toLowerCase().startsWith("id") ? "id" : "en";
  } catch {
    return "id";
  }
}

const initialized = i18n.use(initReactI18next).init({
  resources: { en: { ...en }, id: { ...id } },
  ns: namespaces,
  defaultNS: "common",
  lng: deviceLocale(),
  fallbackLng: "id",
  interpolation: { escapeValue: false },
  initImmediate: false,
  returnNull: false,
});

void initialized;

export function getLocale(): AppLocale {
  return i18n.language === "id" ? "id" : "en";
}

export async function setLocale(locale: AppLocale): Promise<void> {
  await i18n.changeLanguage(locale);
  await AsyncStorage.setItem(STORAGE_KEY, locale).catch(() => undefined);
}

export async function hydrateLocale(): Promise<void> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  if (saved === "id" || saved === "en") {
    await i18n.changeLanguage(saved);
  }
}

/** Translation helper that never returns the raw key in release builds. */
export function safeTranslate(t: TFunction, key: string, fallback = ""): string {
  const value = t(key);
  return value === key ? fallback : value;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [, setTick] = useState(0);

  useEffect(() => {
    void hydrateLocale().finally(() => setTick((value) => value + 1));
    const onChange = () => setTick((value) => value + 1);
    i18n.on("languageChanged", onChange);
    return () => {
      i18n.off("languageChanged", onChange);
    };
  }, []);

  return <>{children}</>;
}

export { i18n };
