import { browser } from "$app/env";
import { goto } from "$app/navigation";
import { resolve } from "$app/paths";
import { stripBase, withBase } from "#lib/paths.ts";
import {
  api,
  type AnalysisResult,
  type InputKind,
  type Report,
  type RiskLevel,
  type SubmitReportInput,
} from "#lib/api";
import { authStore } from "#lib/state/auth.svelte.ts";

export interface AnalyzeQuickDraft {
  tab: InputKind;
  value?: string;
  autoAnalyze?: boolean;
  focusInput?: boolean;
  nonce: string;
}

export interface ReportPrefillDraft {
  scamType?: Report["scamType"];
  message?: string;
  riskLevel?: RiskLevel;
}

export interface BackgroundBanner {
  analysisId: string;
  messageKey: string;
  actionKey: string;
}

class AppState {
  history = $state<AnalysisResult[]>([]);
  reports = $state<Report[]>([]);
  historyLoaded = $state(false);
  reportsLoaded = $state(false);

  toastMessage = $state("");
  backgroundBanner = $state<BackgroundBanner | undefined>(undefined);

  activeAnalyzeTab = $state<InputKind>("message");
  analyzeQuickDraft = $state<AnalyzeQuickDraft | undefined>(undefined);
  reportPrefill = $state<ReportPrefillDraft | undefined>(undefined);

  private returnStorageKey = "safemate-overlay-return";

  /** Route to return to when closing the URL-driven analysis overlay. */
  overlayReturnPath = $state<string | null>(
    browser ? sessionStorage.getItem("safemate-overlay-return") : null,
  );

  setOverlayReturnPath(path: string | null) {
    const normalized = path ? stripBase(path) : null;
    this.overlayReturnPath = normalized;
    if (!browser) return;
    try {
      if (normalized) sessionStorage.setItem(this.returnStorageKey, normalized);
      else sessionStorage.removeItem(this.returnStorageKey);
    } catch {
      // Ignore storage errors.
    }
  }

  private toastTimer: ReturnType<typeof setTimeout> | undefined;
  private backgroundPollers = new Map<string, ReturnType<typeof setInterval>>();

  toast(message: string) {
    this.toastMessage = message;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastMessage = "";
    }, 2400);
  }

  async ensureHistory(force = false) {
    if (this.historyLoaded && !force) return this.history;
    const items = await api.listHistory();
    this.history = items;
    this.historyLoaded = true;
    return items;
  }

  async ensureReports(force = false) {
    if (this.reportsLoaded && !force) return this.reports;
    const items = await api.listReports();
    this.reports = items;
    this.reportsLoaded = true;
    return items;
  }

  upsertHistoryItem(item: AnalysisResult) {
    if (item.status !== "DONE") return;
    const exists = this.history.some((entry) => entry.id === item.id);
    if (exists) {
      this.history = this.history.map((entry) => (entry.id === item.id ? item : entry));
    } else {
      this.history = [item, ...this.history];
    }
  }

  async startAnalysis(
    payload: { kind: InputKind; content: string; file?: File; imageUrl?: string },
    returnPath = "/analyze",
  ): Promise<AnalysisResult | null> {
    if (!authStore.canAnalyze(payload.kind)) {
      if (authStore.isRegistered) {
        authStore.openPlansModal(payload.kind);
      } else {
        authStore.openAuthModal("register", payload.kind);
      }
      return null;
    }

    this.setOverlayReturnPath(returnPath);
    let created: AnalysisResult;
    if (payload.kind === "url") {
      created = await api.analyzeUrl(payload.content);
    } else if (payload.kind === "screenshot" && payload.file) {
      created = await api.analyzeImage(payload.file, payload.imageUrl);
    } else {
      created = await api.analyzeText(payload.content);
    }
    authStore.consume(payload.kind);
    await goto(resolve("/analysis/[id]", { id: created.id }));
    return created;
  }

  trackBackgroundAnalysis(id: string) {
    if (!browser || this.backgroundPollers.has(id)) return;
    const timer = setInterval(async () => {
      try {
        const res = await api.getAnalysis(id);
        if (!res || res.status === "FAILED") {
          clearInterval(timer);
          this.backgroundPollers.delete(id);
          return;
        }
        if (res.status === "DONE") {
          clearInterval(timer);
          this.backgroundPollers.delete(id);
          this.upsertHistoryItem(res);
          this.backgroundBanner = {
            analysisId: res.id,
            messageKey: "overlay.bgReady",
            actionKey: "overlay.bgViewResult",
          };
        }
      } catch {
        clearInterval(timer);
        this.backgroundPollers.delete(id);
      }
    }, 450);
    this.backgroundPollers.set(id, timer);
  }

  showSavedBanner(analysisId: string) {
    this.backgroundBanner = {
      analysisId,
      messageKey: "overlay.bgSaved",
      actionKey: "overlay.bgView",
    };
  }

  dismissBanner() {
    this.backgroundBanner = undefined;
  }

  async submitReport(input: SubmitReportInput): Promise<Report> {
    const created = await api.submitReport(input);
    this.reports = [created, ...this.reports.filter((item) => item.id !== created.id)];
    this.reportsLoaded = true;
    return created;
  }

  async updateReport(id: string, patch: Partial<Report>) {
    const updated = await api.updateReport(id, patch);
    if (updated) {
      this.reports = this.reports.map((item) => (item.id === id ? updated : item));
    }
    return updated;
  }

  openQuickAnalyze(draft: Omit<AnalyzeQuickDraft, "nonce">) {
    this.analyzeQuickDraft = { ...draft, nonce: crypto.randomUUID() };
    void goto(resolve("/analyze"));
  }

  openReportWithPrefill(prefill?: ReportPrefillDraft) {
    this.reportPrefill = prefill;
    void goto(resolve("/community/report"));
  }

  async closeAnalysisOverlay() {
    const target = this.overlayReturnPath ? stripBase(this.overlayReturnPath) : null;
    this.setOverlayReturnPath(null);
    if (target && !target.startsWith("/analysis") && !target.startsWith("/result")) {
      await goto(withBase(target));
      return;
    }
    if (browser && window.history.length > 1 && document.referrer.startsWith(window.location.origin)) {
      window.history.back();
      return;
    }
    await goto(resolve(authStore.isRegistered ? "/history" : "/analyze"));
  }
}

export const appState = new AppState();
