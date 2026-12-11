<script lang="ts">
  import { resolve } from "$app/paths";
  import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock3,
    HelpCircle,
    OctagonX,
  } from "@lucide/svelte";
  import { riskToClass, type AnalysisResult } from "#lib/api";
  import RiskBadge from "#lib/components/analysis/RiskBadge.svelte";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  let {
    check,
    returnPath = "/history",
  }: {
    check: AnalysisResult;
    returnPath?: string;
  } = $props();

  const riskClass = $derived(riskToClass(check.riskLevel));
  const timeLabel = $derived(i18n.formatTimestamp(check.createdAt));
</script>

<a
  href={resolve("/analysis/[id]", { id: check.id })}
  class="history-row"
  onclick={() => {
    appState.setOverlayReturnPath(returnPath);
  }}
>
  <span class={`history-status ${riskClass}`}>
    {#if check.riskLevel === "LOW_RISK"}
      <CheckCircle2 size={20} />
    {:else if check.riskLevel === "WARNING"}
      <AlertTriangle size={20} />
    {:else if check.riskLevel === "SCAM"}
      <OctagonX size={20} />
    {:else}
      <HelpCircle size={20} />
    {/if}
  </span>

  <div class="history-content">
    <div>
      <RiskBadge riskLevel={check.riskLevel} />
      <span class="history-type">{t(`scamType.${check.scamType}`)}</span>
    </div>
    <p>{check.content}</p>
  </div>

  <div class="history-time">
    <Clock3 size={14} /> {timeLabel}
  </div>

  <ArrowRight class="row-arrow" size={18} />
</a>
