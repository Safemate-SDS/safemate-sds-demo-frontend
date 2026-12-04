<script lang="ts">
  import { Check } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let { step }: { step: number } = $props();

  const labels = ["reportForm.steps.whatHappened", "reportForm.steps.details", "reportForm.steps.review"];
</script>

<div class="step-progress">
  {#each labels as labelKey, index (labelKey)}
    <div class:done={index + 1 < step} class:active={index + 1 === step}>
      <span>
        {#if index + 1 < step}
          <Check size={14} />
        {:else}
          {index + 1}
        {/if}
      </span>
      <p>{t(labelKey)}</p>
      {#if index < 2}
        <i></i>
      {/if}
    </div>
  {/each}
</div>
