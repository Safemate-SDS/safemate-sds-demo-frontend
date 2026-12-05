<script lang="ts">
  import { resolve } from "$app/paths";
  import { AlertTriangle, Eye, FileEdit, Megaphone } from "@lucide/svelte";
  import StatCard from "#lib/components/community/StatCard.svelte";
  import StatusBadge from "#lib/components/community/StatusBadge.svelte";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  $effect(() => {
    void appState.ensureReports();
  });

  const mine = $derived(appState.reports.filter((report) => report.own));
  const verifiedMine = $derived(mine.filter((item) => item.status === "verified"));
  const helpedTotal = $derived(
    verifiedMine.reduce((total, item) => total + item.gotToo, 0),
  );
</script>

<div class="container page">
  <div class="community-heading">
    <div>
      <span class="eyebrow">
        <FileEdit size={15} /> {t("myReports.eyebrow")}
      </span>
      <h1>{t("myReports.title")}</h1>
      <p>{t("myReports.subtitle")}</p>
    </div>
    <a class="button primary" href={resolve("/community/report")}>
      <Megaphone size={16} /> {t("myReports.newReport")}
    </a>
  </div>

  <div class="my-report-stats">
    <StatCard value={String(helpedTotal)} label={t("myReports.peopleHelped")} />
    <StatCard value={String(verifiedMine.length)} label={t("myReports.reportsPublished")} />
  </div>

  <section class="panel my-reports-list">
    {#each mine as report (report.id)}
      <div class="my-report-row">
        <div class="my-report-main">
          <StatusBadge status={report.status} />
          <strong>{t(`scamType.${report.scamType}`)}</strong>
          <p>{report.message}</p>
          {#if report.rejectionReason}
            <span class="rejection-reason">
              <AlertTriangle size={14} />
              {t(`myReports.rejectionReasons.${report.rejectionReason}`)}
            </span>
          {/if}
        </div>
        <div class="my-report-side">
          <span>{i18n.formatRelativeTime(report.createdAt)}</span>
          {#if report.status === "rejected"}
            <button
              type="button"
              class="button secondary"
              onclick={() =>
                appState.openReportWithPrefill({
                  scamType: report.scamType,
                  message: report.message,
                  riskLevel: report.riskLevel,
                })}
            >
              <FileEdit size={14} /> {t("myReports.editResubmit")}
            </button>
          {:else}
            <a class="button ghost" href={resolve("/community/report/[id]", { id: report.id })}>
              <Eye size={14} /> {t("myReports.view")}
            </a>
          {/if}
        </div>
      </div>
    {/each}
  </section>
</div>
