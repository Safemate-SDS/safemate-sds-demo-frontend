<script lang="ts">
  import { browser } from "$app/env";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import {
    AlertTriangle,
    CheckCircle2,
    Clipboard,
    Ellipsis,
    Lock,
    Megaphone,
    RefreshCw,
    X,
  } from "@lucide/svelte";
  import { api, type AnalysisResult, type InputKind } from "#lib/api";
  import AnalyzingView from "#lib/components/analysis/AnalyzingView.svelte";
  import ConfirmStopDialog from "#lib/components/analysis/ConfirmStopDialog.svelte";
  import OverlayInput from "#lib/components/analysis/OverlayInput.svelte";
  import ResultView from "#lib/components/analysis/ResultView.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import BrandLogo from "#lib/components/layout/BrandLogo.svelte";
  import { appState } from "#lib/state/app.svelte.ts";
  import { authStore } from "#lib/state/auth.svelte.ts";

  type OverlayPhase = "analyzing" | "result" | "input" | "error";

  let analysis = $state<AnalysisResult | null>(null);
  let loading = $state(true);
  let manualInput = $state(false);
  let confirmStop = $state(false);
  let moreOpen = $state(false);
  let progress = $state(8);
  let completed = $state(0);

  let overlayEl = $state<HTMLDivElement | null>(null);
  let closeBtnEl = $state<HTMLButtonElement | null>(null);
  let moreWrapEl = $state<HTMLDivElement | null>(null);

  const analysisId = $derived(page.params.id ?? "");

  const phase = $derived.by((): OverlayPhase => {
    if (manualInput) return "input";
    if (loading) return "analyzing";
    if (!analysis || analysis.status === "FAILED") return "error";
    if (analysis.status === "PENDING" || analysis.status === "RUNNING") return "analyzing";
    return "result";
  });

  // Load and poll GET /analyses/{id} while status is PENDING or RUNNING
  $effect(() => {
    const id = analysisId;
    if (!id) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let stepTimer: ReturnType<typeof setInterval> | undefined;

    manualInput = false;
    confirmStop = false;
    moreOpen = false;
    loading = true;
    progress = 8;
    completed = 0;

    async function fetchStatus() {
      try {
        const res = await api.getAnalysis(id);
        if (cancelled) return;
        analysis = res;
        loading = false;

        if (!res) {
          if (pollTimer) clearInterval(pollTimer);
          if (stepTimer) clearInterval(stepTimer);
          return;
        }

        if (res.status === "DONE") {
          progress = 100;
          completed = res.kind === "screenshot" ? 4 : 3;
          appState.upsertHistoryItem(res);
          if (pollTimer) clearInterval(pollTimer);
          if (stepTimer) clearInterval(stepTimer);
        } else if (res.status === "FAILED") {
          if (pollTimer) clearInterval(pollTimer);
          if (stepTimer) clearInterval(stepTimer);
        }
      } catch {
        if (!cancelled) {
          loading = false;
          analysis = null;
          if (pollTimer) clearInterval(pollTimer);
          if (stepTimer) clearInterval(stepTimer);
        }
      }
    }

    void fetchStatus();

    pollTimer = setInterval(() => {
      if (
        !analysis ||
        analysis.status === "PENDING" ||
        analysis.status === "RUNNING"
      ) {
        void fetchStatus();
      } else {
        if (pollTimer) clearInterval(pollTimer);
      }
    }, 450);

    const stepStartedAt = Date.now();
    stepTimer = setInterval(() => {
      if (phase !== "analyzing") return;
      const stepCount = analysis?.kind === "screenshot" ? 4 : 3;
      const expectedTotal = analysis?.kind === "screenshot" ? 5000 : 4000;
      const elapsed = Date.now() - stepStartedAt;
      const nextCompleted = Math.min(
        stepCount - 1,
        Math.floor((elapsed / expectedTotal) * stepCount),
      );
      if (nextCompleted > completed) {
        completed = nextCompleted;
      }
      progress = Math.min(95, Math.max(8, Math.round((elapsed / expectedTotal) * 94)));
    }, 180);

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (stepTimer) clearInterval(stepTimer);
    };
  });

  // Lock body scroll and set initial focus while overlay is mounted
  $effect(() => {
    if (!browser) return;
    const scrollY = window.scrollY;
    const prev = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    const focusTimer = setTimeout(() => closeBtnEl?.focus(), 20);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prev.overflow;
      document.body.style.position = prev.position;
      document.body.style.top = prev.top;
      document.body.style.width = prev.width;
      window.scrollTo(0, scrollY);
    };
  });

  // Close "More" dropdown on outside click
  $effect(() => {
    if (!moreOpen || !browser) return;
    const onPointer = (event: PointerEvent) => {
      if (moreWrapEl && !moreWrapEl.contains(event.target as Node)) {
        moreOpen = false;
      }
    };
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  });

  // Ensure Escape always triggers overlay exit/confirmation regardless of focus target
  $effect(() => {
    if (!browser) return;
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || confirmStop) return;
      event.preventDefault();
      if (moreOpen) {
        moreOpen = false;
        return;
      }
      requestExit();
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  });

  function requestExit() {
    if (phase === "analyzing") {
      confirmStop = true;
      return;
    }
    if (phase === "result" && analysis) {
      appState.showSavedBanner(analysis.id);
    }
    void appState.closeAnalysisOverlay();
  }

  function keepInBackground() {
    confirmStop = false;
    if (analysisId) {
      appState.trackBackgroundAnalysis(analysisId);
    }
    void appState.closeAnalysisOverlay();
  }

  function stopAnalyzing() {
    confirmStop = false;
    void appState.closeAnalysisOverlay();
  }

  async function copyReport() {
    if (!analysis) return;
    const title = t(`risk.verdictTitle.${analysis.riskLevel}`);
    const scamType = t(`scamType.${analysis.scamType}`);
    try {
      await navigator.clipboard.writeText(
        `SafeMate: ${title} (${analysis.score}/100) — ${scamType}`,
      );
    } catch {
      // Clipboard may be unavailable in embedded previews.
    }
    moreOpen = false;
    appState.toast(t("toast.reportCopied"));
  }

  function reportAsScam() {
    if (!analysis) return;
    const mappedType =
      analysis.scamType === "PHISHING_LINK" || analysis.scamType === "NONE"
        ? "BANK_PHISHING"
        : analysis.scamType;
    appState.openReportWithPrefill({
      scamType: mappedType,
      message: analysis.content,
      riskLevel: analysis.riskLevel,
    });
  }

  async function submitAnother(payload: {
    kind: InputKind;
    content: string;
    file?: File;
    imageUrl?: string;
  }) {
    await appState.startAnalysis(payload, appState.overlayReturnPath ?? "/");
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (confirmStop) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (moreOpen) {
        moreOpen = false;
        return;
      }
      requestExit();
      return;
    }
    if (event.key !== "Tab" || !overlayEl) return;
    const items = Array.from(
      overlayEl.querySelectorAll<HTMLElement>(
        "button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [href]",
      ),
    ).filter((item) => item.offsetParent !== null);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    event.preventDefault();
    items[next]?.focus();
  }
</script>

<div
  bind:this={overlayEl}
  class="analyze-overlay"
  role="dialog"
  aria-modal="true"
  aria-label={phase === "result" ? t("overlay.resultTopTitle") : t("overlay.analyzingTitle")}
  tabindex="-1"
  onkeydown={handleKeyDown}
>
  <header class="analysis-overlay-topbar">
    <div class="analysis-overlay-topbar-inner">
      <div class="brand">
        <BrandLogo />
      </div>
      {#if phase === "result"}
        <strong>{t("overlay.resultTopTitle")}</strong>
      {:else}
        <span></span>
      {/if}
      <button
        bind:this={closeBtnEl}
        type="button"
        onclick={requestExit}
        aria-label={t("overlay.closeAria")}
      >
        <X size={22} />
      </button>
    </div>
  </header>

  <div class={`analysis-overlay-content ${phase}`}>
    {#if phase === "analyzing"}
      <AnalyzingView
        kind={analysis?.kind ?? "message"}
        content={analysis?.content ?? ""}
        imageUrl={analysis?.imageUrl}
        {progress}
        {completed}
      />
    {:else if phase === "result" && analysis}
      <ResultView result={analysis} />
    {:else if phase === "input"}
      <OverlayInput onAnalyze={submitAnother} />
    {:else}
      <div class="overlay-error-state">
        <span>
          <AlertTriangle size={30} />
        </span>
        <h1>{t("overlay.errorTitle")}</h1>
        <p>{t("overlay.errorDesc")}</p>
        <div>
          <button
            type="button"
            class="button primary"
            onclick={() => {
              manualInput = true;
            }}
          >
            {t("overlay.tryAgain")}
          </button>
          <button
            type="button"
            class="button secondary"
            onclick={() => void appState.closeAnalysisOverlay()}
          >
            {t("overlay.close")}
          </button>
        </div>
      </div>
    {/if}
  </div>

  {#if phase === "result" && analysis}
    <footer class="result-action-bar">
      <div class="saved-history-note">
        {#if authStore.isRegistered}
          <span>
            <CheckCircle2 size={13} /> {t("overlay.savedToHistory")}
          </span>
          <button type="button" onclick={() => void goto(resolve("/history"))}>
            {t("overlay.viewInHistory")}
          </button>
        {:else}
          <span>
            <Lock size={13} /> {t("overlay.signInToViewHistory")}
          </span>
          <button type="button" onclick={() => authStore.openAuthModal("register")}>
            {t("nav.registerAccount")}
          </button>
        {/if}
      </div>
      <div>
        <button
          type="button"
          class="button primary"
          onclick={() => {
            manualInput = true;
          }}
        >
          <RefreshCw size={16} /> {t("overlay.analyzeAnother")}
        </button>
        <button type="button" class="button secondary" onclick={reportAsScam}>
          <Megaphone size={16} /> {t("overlay.reportAsScam")}
        </button>
        <div class="overlay-more" bind:this={moreWrapEl}>
          <button
            type="button"
            class="button secondary"
            aria-label={t("overlay.moreActions")}
            aria-expanded={moreOpen}
            onclick={() => (moreOpen = !moreOpen)}
          >
            <Ellipsis size={18} />
          </button>
          {#if moreOpen}
            <div role="menu">
              <button type="button" role="menuitem" onclick={copyReport}>
                <Clipboard size={14} /> {t("overlay.copyReport")}
              </button>
              {#if authStore.isRegistered}
                <button
                  type="button"
                  role="menuitem"
                  onclick={() => {
                    moreOpen = false;
                    appState.toast(t("toast.savedToHistory"));
                  }}
                >
                  <CheckCircle2 size={14} /> {t("overlay.saveToHistory")}
                </button>
              {/if}
            </div>
          {/if}
        </div>
      </div>
    </footer>
  {/if}

  <ConfirmStopDialog bind:open={confirmStop} onKeep={keepInBackground} onStop={stopAnalyzing} />
</div>
