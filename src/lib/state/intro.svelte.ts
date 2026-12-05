import { browser } from "$app/env";

export const INTRO_SEEN_KEY = "safemate_intro_seen";
export const INTRO_STEP_COUNT = 3;

export type IntroStep = 1 | 2 | 3;

export function parseIntroStep(raw: string | null | undefined): IntroStep {
  if (raw === "2") return 2;
  if (raw === "3") return 3;
  return 1;
}

function readSeenFlag(): boolean {
  if (!browser) return false;
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(INTRO_SEEN_KEY) === "true";
  } catch {
    return false;
  }
}

class IntroStore {
  checked = $state(false);
  seen = $state(false);

  checkSeen(): boolean {
    if (!browser) return false;
    const isSeen = readSeenFlag();
    this.seen = isSeen;
    this.checked = true;
    return isSeen;
  }

  markSeen() {
    this.seen = true;
    this.checked = true;
    if (!browser) return;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(INTRO_SEEN_KEY, "true");
      }
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }
}

export const introStore = new IntroStore();
