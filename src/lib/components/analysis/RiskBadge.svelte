<script lang="ts">
  import { AlertTriangle, CheckCircle2, HelpCircle, OctagonX } from "@lucide/svelte";
  import { riskToClass, type RiskLevel } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";

  let { riskLevel }: { riskLevel: RiskLevel } = $props();

  const riskClass = $derived(riskToClass(riskLevel));
  const label = $derived(t(`risk.${riskLevel}`));
</script>

<span class={`risk-badge ${riskClass}`}>
  {#if riskLevel === "SCAM"}
    <OctagonX size={14} strokeWidth={2.5} />
  {:else if riskLevel === "WARNING"}
    <AlertTriangle size={14} strokeWidth={2.5} />
  {:else if riskLevel === "LOW_RISK"}
    <CheckCircle2 size={14} strokeWidth={2.5} />
  {:else}
    <HelpCircle size={14} strokeWidth={2.5} />
  {/if}
  {label}
</span>
