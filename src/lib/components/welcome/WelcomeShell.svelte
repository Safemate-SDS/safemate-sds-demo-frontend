<script lang="ts">
  import { browser } from "$app/env";
  import { ArrowRight, ChevronLeft } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { cubicOut } from "svelte/easing";
  import LanguageSwitcher from "#lib/components/layout/LanguageSwitcher.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { INTRO_STEP_COUNT, type IntroStep } from "#lib/state/intro.svelte.ts";
  import StepProgress from "./StepProgress.svelte";
  import StepScene1 from "./StepScene1.svelte";
  import StepScene2 from "./StepScene2.svelte";
  import StepScene3 from "./StepScene3.svelte";

  let {
    step,
    direction = 1,
    onStepChange,
    onComplete,
  }: {
    step: IntroStep;
    direction?: 1 | -1;
    onStepChange: (next: IntroStep) => void;
    onComplete: () => void;
  } = $props();

  let reducedMotion = $state(false);
  let tabHidden = $state(false);
  let stepTitleEl = $state<HTMLHeadingElement | null>(null);
  let mounted = false;
  let lastSeenStep: IntroStep | null = null;
  let touchStartX = 0;
  let touchStartY = 0;

  const titleKey = $derived(`welcome.step${step}.title`);
  const bodyKey = $derived(`welcome.step${step}.body`);

  function stepSlide(_node: Element, params: { x: number; duration: number }) {
    return {
      duration: params.duration,
      easing: cubicOut,
      css: (progress: number, u: number) =>
        params.x === 0
          ? `opacity: ${progress};`
          : `opacity: ${progress}; transform: translate3d(${u * params.x}px, 0, 0);`,
    };
  }

  onMount(() => {
    mounted = true;
    lastSeenStep = step;
    tabHidden = document.hidden;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = media.matches;

    const onMediaChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
    };
    const onVisibility = () => {
      tabHidden = document.hidden;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onComplete();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        if (step < 3) onStepChange((step + 1) as IntroStep);
        else onComplete();
        return;
      }
      if (event.key === "ArrowLeft" && step > 1) {
        event.preventDefault();
        onStepChange((step - 1) as IntroStep);
        return;
      }
      if (event.key === "Enter") {
        const target = event.target as HTMLElement | null;
        if (target && target.closest("button, a, input, textarea, select")) return;
        event.preventDefault();
        handleNext();
      }
    };

    media.addEventListener("change", onMediaChange);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      media.removeEventListener("change", onMediaChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  // Move focus to the step heading whenever the step changes
  $effect(() => {
    const active = step;
    if (!browser || !mounted) return;
    if (lastSeenStep !== null && lastSeenStep !== active) {
      lastSeenStep = active;
      setTimeout(() => {
        stepTitleEl?.focus();
      }, 20);
    }
  });

  function handleNext() {
    if (step < 3) {
      onStepChange((step + 1) as IntroStep);
    } else {
      onComplete();
    }
  }

  function handleBack() {
    if (step > 1) {
      onStepChange((step - 1) as IntroStep);
    }
  }

  function handleTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }

  function handleTouchEnd(event: TouchEvent) {
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0) handleNext();
    else handleBack();
  }
</script>

<div
  class="welcome-page"
  class:paused={tabHidden}
  class:reduced={reducedMotion}
  role="region"
  aria-label={t("welcome.pageTitle")}
  ontouchstart={handleTouchStart}
  ontouchend={handleTouchEnd}
>
  <p class="sr-only" aria-live="polite" aria-atomic="true">
    {t("welcome.stepLive", { step, total: INTRO_STEP_COUNT })}
  </p>

  <div class="welcome-column">
    <header class="welcome-topbar">
      <div class="brand" aria-label={t("nav.homeAria")}>
        <img class="brand-logo" src="/safemate-logo-dark.png" alt="SafeMate" />
      </div>

      <div class="welcome-top-actions">
        <LanguageSwitcher compact />
        <button type="button" class="welcome-skip-btn" onclick={onComplete}>
          {t("welcome.skip")}
        </button>
      </div>
    </header>

    <div class="welcome-stage-wrap">
      <div class="welcome-scene-track">
        {#key step}
          <div
            class="welcome-scene-slot"
            in:stepSlide={{ x: reducedMotion ? 0 : direction * 24, duration: reducedMotion ? 160 : 300 }}
            out:stepSlide={{ x: reducedMotion ? 0 : direction * -24, duration: reducedMotion ? 160 : 300 }}
          >
            {#if step === 1}
              <StepScene1 {reducedMotion} {tabHidden} />
            {:else if step === 2}
              <StepScene2 {reducedMotion} {tabHidden} />
            {:else}
              <StepScene3 {reducedMotion} {tabHidden} />
            {/if}
          </div>
        {/key}
      </div>

      <div class="welcome-copy">
        <h1 bind:this={stepTitleEl} tabindex="-1">{t(titleKey)}</h1>
        <p>{t(bodyKey)}</p>
      </div>
    </div>

    <footer class="welcome-bottom">
      <StepProgress {step} onSelect={onStepChange} />

      <div class="welcome-nav-actions" class:has-back={step > 1}>
        {#if step > 1}
          <button type="button" class="button secondary welcome-back-btn" onclick={handleBack}>
            <ChevronLeft size={17} /> {t("welcome.back")}
          </button>
        {/if}

        <button type="button" class="button primary welcome-next-btn" onclick={handleNext}>
          {step === 3 ? t("welcome.start") : t("welcome.next")}
          <ArrowRight size={17} />
        </button>
      </div>
    </footer>
  </div>
</div>
