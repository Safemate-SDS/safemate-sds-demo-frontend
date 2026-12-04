import { browser } from "$app/env";
import en from "./locales/en.json";
import km from "./locales/km.json";

export type Language = "en" | "km";

const STORAGE_KEY = "safemate-language";
const dictionaries: Record<Language, Record<string, unknown>> = { en, km };

function getInitialLanguage(): Language {
  if (!browser) return "en";
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "km") return saved;
    if (navigator.language.toLowerCase().startsWith("km")) return "km";
  } catch {
    // Ignore storage access errors.
  }
  return "en";
}

function resolvePath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`,
  );
}

class I18nStore {
  language = $state<Language>(getInitialLanguage());

  setLanguage(next: Language) {
    this.language = next;
    if (browser) {
      try {
        sessionStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors.
      }
      document.documentElement.lang = next;
    }
  }

  toggleLanguage() {
    this.setLanguage(this.language === "en" ? "km" : "en");
  }

  t(key: string, vars?: Record<string, string | number>): string {
    const active = resolvePath(dictionaries[this.language], key);
    if (typeof active === "string") return interpolate(active, vars);
    const fallback = resolvePath(dictionaries.en, key);
    if (typeof fallback === "string") return interpolate(fallback, vars);
    return key;
  }

  tArray(key: string): string[] {
    const active = resolvePath(dictionaries[this.language], key);
    if (Array.isArray(active)) return active.map(String);
    const fallback = resolvePath(dictionaries.en, key);
    if (Array.isArray(fallback)) return fallback.map(String);
    return [];
  }

  formatRelativeTime(iso: string): string {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    if (Number.isNaN(diffMs)) return iso;
    const mins = Math.floor(diffMs / 60_000);
    if (mins < 2) return this.t("time.justNow");
    if (mins < 60) return this.t("time.minutesAgo", { count: mins });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return this.t("time.hoursAgo", { count: hours });
    const days = Math.floor(hours / 24);
    if (days === 1) return this.t("time.yesterday");
    return this.t("time.daysAgo", { count: days });
  }

  formatTimestamp(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    if (diffMs < 120_000) return this.t("time.justNow");

    const timeStr = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);

    const isSameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    if (isSameDay) return this.t("time.todayAt", { time: timeStr });

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      date.getFullYear() === yesterday.getFullYear() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getDate() === yesterday.getDate();
    if (isYesterday) return this.t("time.yesterdayAt", { time: timeStr });

    if (this.language === "km") {
      const khMonths = [
        "មករា",
        "កុម្ភៈ",
        "មីនា",
        "មេសា",
        "ឧសភា",
        "មិថុនា",
        "កក្កដា",
        "សីហា",
        "កញ្ញា",
        "តុលា",
        "វិច្ឆិកា",
        "ធ្នូ",
      ];
      return `${date.getDate()} ${khMonths[date.getMonth()]} ${timeStr}`;
    }

    const dateStr = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
    return `${dateStr}, ${timeStr}`;
  }
}

export const i18n = new I18nStore();
export const t = (key: string, vars?: Record<string, string | number>) => i18n.t(key, vars);
export const tArray = (key: string) => i18n.tArray(key);
