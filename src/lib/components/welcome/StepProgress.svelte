<script lang="ts">
  import { t } from "#lib/i18n/index.svelte.ts";
  import type { IntroStep } from "#lib/state/intro.svelte.ts";

  let {
    step,
    onSelect,
  }: {
    step: IntroStep;
    onSelect: (target: IntroStep) => void;
  } = $props();

  const items: { id: IntroStep; titleKey: string }[] = [
    { id: 1, titleKey: "welcome.step1.title" },
    { id: 2, titleKey: "welcome.step2.title" },
    { id: 3, titleKey: "welcome.step3.title" },
  ];
</script>

<div class="welcome-dots" role="navigation" aria-label={t("welcome.progressAria")}>
  {#each items as item (item.id)}
    <button
      type="button"
      class="welcome-dot"
      class:active={step === item.id}
      aria-label={t("welcome.stepDotAria", { step: item.id, title: t(item.titleKey) })}
      aria-current={step === item.id ? "step" : undefined}
      onclick={() => onSelect(item.id)}
    ></button>
  {/each}
</div>
