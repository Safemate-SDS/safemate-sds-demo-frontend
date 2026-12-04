<script lang="ts">
  import {
    AlertTriangle,
    Check,
    FileSearch,
    ShieldCheck,
    TriangleAlert,
  } from "@lucide/svelte";
  import { riskToClass, type AnalysisResult } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";
  import HighlightedText from "./HighlightedText.svelte";
  import RiskBadge from "./RiskBadge.svelte";
  import RiskGauge from "./RiskGauge.svelte";
  import SignalBar from "./SignalBar.svelte";

  let { result }: { result: AnalysisResult } = $props();

  const riskClass = $derived(riskToClass(result.riskLevel));
  const isSafe = $derived(result.riskLevel === "LOW_RISK");
  const confidencePct = $derived(Math.round(result.confidence * 100));
</script>

<div class="overlay-result-view">
  <section class={`overlay-verdict ${riskClass}`}>
    <RiskGauge score={result.score} riskLevel={result.riskLevel} />
    <div>
      <RiskBadge riskLevel={result.riskLevel} />
      <h1>{t(`risk.verdictTitle.${result.riskLevel}`)}</h1>
      <p class="overlay-verdict-summary">{t(`risk.verdictSummary.${result.riskLevel}`)}</p>
      <div class="overlay-verdict-meta">
        <span class="type-chip">
          {t("overlay.scamTypePrefix")} <strong>{t(`scamType.${result.scamType}`)}</strong>
        </span>
        <span class="type-chip">
          {t("risk.confidence")} <strong>{confidencePct}%</strong>
        </span>
      </div>
    </div>
  </section>

  <section class="overlay-result-section">
    <h2>
      <TriangleAlert size={18} />
      {isSafe ? t("overlay.whatWeFound") : t("overlay.whyFlagged")}
    </h2>
    <div class="overlay-flags">
      {#each result.flags as flag (flag.code)}
        <article>
          <span class={`flag-icon ${riskClass}`}>
            {#if isSafe}
              <Check size={16} />
            {:else}
              <TriangleAlert size={16} />
            {/if}
          </span>
          <div>
            <strong>{t(`flags.${flag.code}.title`)}</strong>
            <p>{t(`flags.${flag.code}.detail`)}</p>
          </div>
        </article>
      {/each}
    </div>
    <blockquote>
      “<HighlightedText content={result.content} riskLevel={result.riskLevel} flags={result.flags} />”
    </blockquote>
    {#if result.source.ocr || result.source.urls.length > 0}
      <div class="overlay-source-meta">
        {#if result.source.ocr}
          <div class="overlay-source-block">
            <span>{t("overlay.extractedOcr")}</span>
            <p>{result.source.ocr}</p>
          </div>
        {/if}
        {#if result.source.urls.length > 0}
          <div class="overlay-source-block">
            <span>{t("overlay.detectedUrls")}</span>
            {#each result.source.urls as url (url)}
              <p><code>{url}</code></p>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  </section>

  <section class="overlay-result-section">
    <h2>
      <FileSearch size={18} /> {t("overlay.howDecided")}
    </h2>
    <div class="overlay-signals">
      {#each result.signals as signal (signal.code)}
        <SignalBar
          label={t(`signals.${signal.code}`)}
          value={signal.value}
          riskLevel={result.riskLevel}
        />
      {/each}
    </div>
  </section>

  <section class="overlay-result-section">
    <h2>
      <ShieldCheck size={18} /> {t("overlay.whatToDo")}
    </h2>
    <ul>
      {#each result.advice as code (code)}
        <li>
          <Check size={15} /> {t(`advice.${code}`)}
        </li>
      {/each}
    </ul>
  </section>

  <p class="overlay-disclaimer">
    <AlertTriangle size={14} /> {t("overlay.disclaimer")}
  </p>
</div>
