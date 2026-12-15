import { browser } from "$app/env";
import type { InputKind } from "#lib/api";

export type PlanId = "guest" | "normal";
export type ActiveModal = "auth" | "plans" | "telegram" | "download" | "profile" | null;
export type AuthMode = "register" | "login";

export interface UserAccount {
  name: string;
  email: string;
  plan: "normal";
  createdAt: string;
}

export type UsageCounts = Record<InputKind, number>;

interface DailyUsageRecord extends UsageCounts {
  date: string;
}

interface PersistedAuthState {
  user: UserAccount | null;
  guestUsage: UsageCounts;
  dailyUsage: DailyUsageRecord;
}

const STORAGE_KEY = "safemate-auth-v1";

export const GUEST_LIMITS: UsageCounts = {
  message: 1,
  screenshot: 1,
  url: 1,
};

export const NORMAL_DAILY_LIMITS: UsageCounts = {
  message: 3,
  screenshot: 3,
  url: 3,
};

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function emptyUsage(): UsageCounts {
  return { message: 0, url: 0, screenshot: 0 };
}

function emptyDailyUsage(date = getLocalDateKey()): DailyUsageRecord {
  return { date, message: 0, url: 0, screenshot: 0 };
}

function sanitizeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

class AuthStore {
  user = $state<UserAccount | null>(null);
  guestUsage = $state<UsageCounts>(emptyUsage());
  dailyUsage = $state<DailyUsageRecord>(emptyDailyUsage(""));
  hydrated = $state(false);

  activeModal = $state<ActiveModal>(null);
  authMode = $state<AuthMode>("register");
  limitReachedKind = $state<InputKind | null>(null);

  readonly isRegistered = $derived(this.user !== null);
  readonly currentPlan = $derived<PlanId>(this.user ? "normal" : "guest");

  hydrate() {
    if (!browser || this.hydrated) return;
    const today = getLocalDateKey();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedAuthState>;
        if (
          parsed.user &&
          typeof parsed.user.email === "string" &&
          typeof parsed.user.name === "string"
        ) {
          this.user = {
            name: parsed.user.name,
            email: parsed.user.email,
            plan: "normal",
            createdAt:
              typeof parsed.user.createdAt === "string"
                ? parsed.user.createdAt
                : new Date().toISOString(),
          };
        }
        if (parsed.guestUsage) {
          this.guestUsage = {
            message: sanitizeCount(parsed.guestUsage.message),
            url: sanitizeCount(parsed.guestUsage.url),
            screenshot: sanitizeCount(parsed.guestUsage.screenshot),
          };
        }
        if (parsed.dailyUsage && parsed.dailyUsage.date === today) {
          this.dailyUsage = {
            date: today,
            message: sanitizeCount(parsed.dailyUsage.message),
            url: sanitizeCount(parsed.dailyUsage.url),
            screenshot: sanitizeCount(parsed.dailyUsage.screenshot),
          };
        } else {
          this.dailyUsage = emptyDailyUsage(today);
        }
      } else {
        this.dailyUsage = emptyDailyUsage(today);
      }
    } catch {
      this.dailyUsage = emptyDailyUsage(today);
    }
    this.hydrated = true;
    this.persist();
  }

  private ensureCurrentDay() {
    const today = getLocalDateKey();
    if (this.dailyUsage.date !== today) {
      this.dailyUsage = emptyDailyUsage(today);
      this.persist();
    }
  }

  private persist() {
    if (!browser) return;
    try {
      const payload: PersistedAuthState = {
        user: this.user,
        guestUsage: this.guestUsage,
        dailyUsage: this.dailyUsage,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / privacy mode errors.
    }
  }

  getLimit(kind: InputKind): number {
    return this.user ? NORMAL_DAILY_LIMITS[kind] : GUEST_LIMITS[kind];
  }

  getUsed(kind: InputKind): number {
    if (!this.user) {
      return this.guestUsage[kind];
    }
    const today = getLocalDateKey();
    if (this.dailyUsage.date !== today) return 0;
    return this.dailyUsage[kind];
  }

  getRemaining(kind: InputKind): number {
    return Math.max(0, this.getLimit(kind) - this.getUsed(kind));
  }

  canAnalyze(kind: InputKind): boolean {
    return this.getRemaining(kind) > 0;
  }

  consume(kind: InputKind): boolean {
    if (!this.canAnalyze(kind)) return false;
    if (!this.user) {
      this.guestUsage = {
        ...this.guestUsage,
        [kind]: this.guestUsage[kind] + 1,
      };
      this.persist();
      return true;
    }
    this.ensureCurrentDay();
    this.dailyUsage = {
      ...this.dailyUsage,
      [kind]: this.dailyUsage[kind] + 1,
    };
    this.persist();
    return true;
  }

  register(input: { name: string; email: string }): UserAccount {
    const name = input.name.trim() || input.email.split("@")[0] || "SafeMate User";
    const email = input.email.trim().toLowerCase();
    const account: UserAccount = {
      name,
      email,
      plan: "normal",
      createdAt: new Date().toISOString(),
    };
    this.user = account;
    this.ensureCurrentDay();
    this.limitReachedKind = null;
    this.activeModal = null;
    this.persist();
    return account;
  }

  login(input: { email: string }): UserAccount {
    const email = input.email.trim().toLowerCase();
    const derivedName = email.split("@")[0]?.replace(/[._-]+/g, " ") || "SafeMate User";
    const formattedName = derivedName.replace(/\b\w/g, (char) => char.toUpperCase());
    const account: UserAccount = {
      name: formattedName,
      email,
      plan: "normal",
      createdAt: new Date().toISOString(),
    };
    this.user = account;
    this.ensureCurrentDay();
    this.limitReachedKind = null;
    this.activeModal = null;
    this.persist();
    return account;
  }

  logout() {
    this.user = null;
    this.limitReachedKind = null;
    this.persist();
  }

  openAuthModal(mode: AuthMode = "register", reason: InputKind | null = null) {
    this.authMode = mode;
    this.limitReachedKind = reason;
    this.activeModal = "auth";
  }

  openPlansModal(reason: InputKind | null = null) {
    this.limitReachedKind = reason;
    this.activeModal = "plans";
  }

  openTelegramModal() {
    this.limitReachedKind = null;
    this.activeModal = "telegram";
  }

  openDownloadModal() {
    this.limitReachedKind = null;
    this.activeModal = "download";
  }

  openProfileModal() {
    if (!this.user) {
      this.openAuthModal("register");
      return;
    }
    this.limitReachedKind = null;
    this.activeModal = "profile";
  }

  updateProfile(input: { name: string }): UserAccount | null {
    if (!this.user) return null;
    const trimmed = input.name.trim();
    if (!trimmed) return this.user;
    this.user = {
      ...this.user,
      name: trimmed,
    };
    this.persist();
    return this.user;
  }

  closeModal() {
    this.activeModal = null;
    this.limitReachedKind = null;
  }
}

export const authStore = new AuthStore();
