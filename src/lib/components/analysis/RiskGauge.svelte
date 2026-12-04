<script lang="ts">
  import { riskToClass, type RiskLevel } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";

  let { score, riskLevel }: { score: number; riskLevel: RiskLevel } = $props();

  const radius = 57;
  const circumference = Math.PI * 2 * radius;
  const offset = $derived(circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference);
  const riskClass = $derived(riskToClass(riskLevel));
</script>

<div class={`overlay-risk-gauge ${riskClass}`}>
  <svg viewBox="0 0 140 140" aria-hidden="true">
    <circle cx="70" cy="70" r={radius} />
    <circle
      class="value"
      cx="70"
      cy="70"
      r={radius}
      stroke-dasharray={circumference}
      stroke-dashoffset={offset}
    />
  </svg>
  <div>
    <strong>{score}</strong>
    <span>{t("risk.riskScore")}</span>
  </div>
</div>
