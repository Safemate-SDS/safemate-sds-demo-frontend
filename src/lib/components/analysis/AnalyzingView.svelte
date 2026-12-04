<script lang="ts">
  import { Check, Link2, MessageSquareText, Shield } from "@lucide/svelte";
  import type { InputKind } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    kind,
    content,
    imageUrl,
    progress,
    completed,
  }: {
    kind: InputKind;
    content: string;
    imageUrl?: string;
    progress: number;
    completed: number;
  } = $props();

  const steps = $derived(
    kind === "screenshot"
      ? [
          "overlay.steps.ocr",
          "overlay.steps.patterns",
          "overlay.steps.classifier",
          "overlay.steps.links",
        ]
      : ["overlay.steps.patterns", "overlay.steps.classifier", "overlay.steps.links"],
  );
</script>

<div class="focused-analyzing-view">
  <div class="overlay-scanner">
    <Shield size={38} />
    <i></i>
    <i></i>
  </div>

  <h1>{t("overlay.analyzingTitle")}</h1>

  <div class={`analysis-preview ${kind}`}>
    {#if imageUrl}
      <img src={imageUrl} alt={t("overlay.analyzingAlt")} />
    {:else}
      <span>
        {#if kind === "url"}
          <Link2 size={17} />
        {:else}
          <MessageSquareText size={17} />
        {/if}
      </span>
    {/if}
    <p>{content}</p>
  </div>

  <div class="overlay-progress">
    <span style={`width: ${Math.min(100, progress)}%`}></span>
  </div>

  <div class="overlay-step-list">
    {#each steps as stepKey, index (stepKey)}
      <div class:done={index < completed} class:current={index === completed}>
        <span>
          {#if index < completed}
            <Check size={15} />
          {:else}
            {index + 1}
          {/if}
        </span>
        <strong>{t(stepKey)}</strong>
        <small>
          {#if index < completed}
            {t("overlay.stepStatus.complete")}
          {:else if index === completed}
            {t("overlay.stepStatus.checking")}
          {:else}
            {t("overlay.stepStatus.waiting")}
          {/if}
        </small>
      </div>
    {/each}
  </div>
</div>
