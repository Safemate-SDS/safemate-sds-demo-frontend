import { browser } from "$app/env";

export type Theme = "dark" | "light";

const STORAGE_KEY = "safemate-theme";

function getInitialTheme(): Theme {
  if (!browser) return "dark";
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage access errors.
  }
  return "dark";
}

class ThemeStore {
  theme = $state<Theme>(getInitialTheme());

  setTheme(next: Theme) {
    this.theme = next;
    if (browser) {
      try {
        sessionStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors.
      }
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    }
  }

  toggleTheme() {
    this.setTheme(this.theme === "dark" ? "light" : "dark");
  }
}

export const themeStore = new ThemeStore();
