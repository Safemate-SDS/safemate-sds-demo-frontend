<script lang="ts">
  import { CheckCircle2, Circle } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    reducedMotion = false,
    tabHidden = false,
  }: {
    reducedMotion?: boolean;
    tabHidden?: boolean;
  } = $props();

  let chipStage = $state(0);
  const activeStage = $derived(reducedMotion ? 3 : chipStage);

  const pipelineChips = [
    { index: 1, key: "welcome.step2.chips.patterns" },
    { index: 2, key: "welcome.step2.chips.ai" },
    { index: 3, key: "welcome.step2.chips.link" },
  ] as const;

  onMount(() => {
    if (reducedMotion) {
      chipStage = 3;
      return;
    }

    let elapsed = 0;
    const tick = setInterval(() => {
      if (tabHidden) return;
      elapsed += 120;
      if (elapsed >= 1440) {
        chipStage = 3;
        clearInterval(tick);
      } else if (elapsed >= 960) {
        chipStage = 2;
      } else if (elapsed >= 480) {
        chipStage = 1;
      }
    }, 120);

    return () => clearInterval(tick);
  });
</script>

<div class="welcome-scene welcome-scene-2" class:reduced={reducedMotion} aria-hidden="true">
  <div class="welcome-scan-card">
    <span class="welcome-scan-beam"></span>
    <p class="welcome-scan-text">
      {t("welcome.step2.msgLead")}<mark class="welcome-hl hl-1">{t("welcome.step2.msgBank")}</mark
      >{t("welcome.step2.msgMid")}<mark class="welcome-hl hl-2"
        >{t("welcome.step2.msgUrgency")}</mark
      >{t("welcome.step2.msgTail")}<mark class="welcome-hl hl-3"
        >{t("welcome.step2.msgDomain")}</mark
      >
    </p>
  </div>

  <div class="welcome-pipeline-chips">
    {#each pipelineChips as chip (chip.key)}
      {@const lit = activeStage >= chip.index}
      <div class="welcome-pipe-chip" class:lit>
        {#if lit}
          <CheckCircle2 size={14} />
        {:else}
          <Circle size={14} />
        {/if}
        <span>{t(chip.key)}</span>
      </div>
    {/each}
  </div>
</div>
