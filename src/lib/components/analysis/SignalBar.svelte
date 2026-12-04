<script lang="ts">
  import { riskToClass, type RiskLevel } from "#lib/api";

  let {
    label,
    value,
    riskLevel,
    variant = "overlay",
  }: {
    label: string;
    value: number;
    riskLevel: RiskLevel;
    variant?: "overlay" | "panel";
  } = $props();

  const riskClass = $derived(riskToClass(riskLevel));
  const clamped = $derived(Math.max(0, Math.min(100, value)));
</script>

{#if variant === "panel"}
  <div class="signal-row">
    <div>
      <span>{label}</span>
      <strong>{clamped}%</strong>
    </div>
    <div class="signal-track">
      <span class={riskClass} style={`width: ${clamped}%`}></span>
    </div>
  </div>
{:else}
  <div class="overlay-signal">
    <div>
      <span>{label}</span>
      <strong>{clamped}%</strong>
    </div>
    <i>
      <span class={riskClass} style={`width: ${clamped}%`}></span>
    </i>
  </div>
{/if}
