<script lang="ts">
  import { AlertTriangle, Check, Circle } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    reducedMotion = false,
    tabHidden = false,
  }: {
    reducedMotion?: boolean;
    tabHidden?: boolean;
  } = $props();

  let tickStage = $state(0);
  const completedTicks = $derived(reducedMotion ? 3 : tickStage);

  const adviceKeys = [
    "welcome.step3.advice1",
    "welcome.step3.advice2",
    "welcome.step3.advice3",
  ] as const;

  onMount(() => {
    if (reducedMotion) {
      tickStage = 3;
      return;
    }

    let elapsed = 0;
    const tick = setInterval(() => {
      if (tabHidden) return;
      elapsed += 120;
      if (elapsed >= 1560) {
        tickStage = 3;
        clearInterval(tick);
      } else if (elapsed >= 1080) {
        tickStage = 2;
      } else if (elapsed >= 600) {
        tickStage = 1;
      }
    }, 120);

    return () => clearInterval(tick);
  });
</script>

<div class="welcome-scene welcome-scene-3" class:reduced={reducedMotion} aria-hidden="true">
  <div class="welcome-shield-wrap">
    <svg class="welcome-shield-svg" viewBox="0 0 64 72" fill="none">
      <path
        class="welcome-shield-stroke"
        d="M32 5L57 14V34C57 49.5 46.2 61.8 32 67C17.8 61.8 7 49.5 7 34V14L32 5Z"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
      <path
        class="welcome-shield-check"
        d="M22 36L29 43L43 27"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </div>

  <div class="welcome-verdict-chip">
    <AlertTriangle size={15} />
    <span>{t("welcome.step3.verdict")}</span>
  </div>

  <ul class="welcome-advice-list">
    {#each adviceKeys as key, index (key)}
      {@const done = completedTicks >= index + 1}
      <li class="welcome-advice-item" class:done>
        <span class="welcome-advice-icon">
          {#if done}
            <Check size={12} strokeWidth={2.75} />
          {:else}
            <Circle size={12} />
          {/if}
        </span>
        <span>{t(key)}</span>
      </li>
    {/each}
  </ul>
</div>
