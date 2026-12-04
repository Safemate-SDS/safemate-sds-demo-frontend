<script lang="ts">
  import { CheckCircle2, ShieldCheck } from "@lucide/svelte";
  import ModerationRow from "#lib/components/community/ModerationRow.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  $effect(() => {
    void appState.ensureReports();
  });

  const pending = $derived(appState.reports.filter((report) => report.status === "review"));
</script>

<div class="container page moderation-page">
  <div class="community-heading">
    <div>
      <span class="eyebrow">
        <ShieldCheck size={15} /> {t("moderation.eyebrow")}
      </span>
      <h1>{t("moderation.title")}</h1>
      <p>{t("moderation.subtitle")}</p>
    </div>
    <span class="count-pill">{t("moderation.pendingCount", { count: pending.length })}</span>
  </div>

  <section class="panel moderation-table-wrap">
    {#if pending.length > 0}
      <table class="moderation-table">
        <thead>
          <tr>
            <th>{t("moderation.colPreview")}</th>
            <th>{t("moderation.colScamType")}</th>
            <th>{t("moderation.colAiRisk")}</th>
            <th>{t("moderation.colReports")}</th>
            <th>{t("moderation.colSubmitted")}</th>
            <th>{t("moderation.colActions")}</th>
          </tr>
        </thead>
        <tbody>
          {#each pending as report (report.id)}
            <ModerationRow {report} />
          {/each}
        </tbody>
      </table>
    {:else}
      <div class="community-empty">
        <CheckCircle2 size={28} />
        <h2>{t("moderation.emptyTitle")}</h2>
        <p>{t("moderation.emptyDesc")}</p>
      </div>
    {/if}
  </section>
</div>
