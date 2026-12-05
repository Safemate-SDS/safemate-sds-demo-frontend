<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import {
    ArrowLeft,
    ArrowRight,
    Flag,
    HelpCircle,
    MessageCircle,
    Send,
    Share2,
    Sparkles,
    ThumbsUp,
    UserRound,
    UsersRound,
  } from "@lucide/svelte";
  import { api, type Comment } from "#lib/api";
  import RiskBadge from "#lib/components/analysis/RiskBadge.svelte";
  import SignalBar from "#lib/components/analysis/SignalBar.svelte";
  import CommentItem from "#lib/components/community/CommentItem.svelte";
  import ReportCard from "#lib/components/community/ReportCard.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  const reportId = $derived(page.params.id ?? "");

  let comments = $state<Comment[]>([]);
  let commentText = $state("");
  let gotToo = $state(false);
  let helpful = $state(false);

  $effect(() => {
    void appState.ensureReports();
  });

  $effect(() => {
    const id = reportId;
    if (!id) return;
    let cancelled = false;
    void api.listComments(id).then((items) => {
      if (!cancelled) comments = items;
    });
    return () => {
      cancelled = true;
    };
  });

  const report = $derived(
    appState.reports.find((item) => item.id === reportId) ?? appState.reports[0],
  );

  const related = $derived.by(() => {
    if (!report) return [];
    const matching = appState.reports
      .filter((item) => item.id !== report.id && item.scamType === report.scamType)
      .slice(0, 3);
    return matching.length > 0 ? matching : appState.reports.slice(0, 3);
  });

  async function postComment() {
    if (!report || !commentText.trim()) return;
    const created = await api.addComment(report.id, commentText.trim());
    comments = [...comments, created];
    commentText = "";
    await appState.updateReport(report.id, { commentsCount: report.commentsCount + 1 });
    appState.toast(t("toast.commentPosted"));
  }

  async function shareReport() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard fallback in embedded previews.
    }
    appState.toast(t("toast.shareLinkCopied"));
  }
</script>

{#if report}
  <div class="container page report-detail-page">
    <a class="back-link" href={resolve("/community")}>
      <ArrowLeft size={14} /> {t("reportForm.backToCommunity")}
    </a>

    <div class="detail-grid">
      <div>
        <ReportCard {report} full />
        {#if report.screenshots?.length}
          <div class="screenshot-gallery">
            {#each report.screenshots as image (image)}
              <img src={image} alt={t("reportDetail.screenshotAlt")} />
            {/each}
          </div>
        {/if}
      </div>

      <section class="panel analysis-panel">
        <div class="analysis-panel-head">
          <span>
            <Sparkles size={17} />
          </span>
          <div>
            <h2>{t("reportDetail.analysisTitle")}</h2>
            <p>{t("reportDetail.analysisSubtitle")}</p>
          </div>
        </div>
        <div class="mini-score">
          <strong>{report.score}</strong>
          <div>
            <RiskBadge riskLevel={report.riskLevel} />
            <span>{t("risk.riskScoreOutOf100")}</span>
          </div>
        </div>
        <div class="signals">
          <SignalBar
            variant="panel"
            label={t("signals.RULES")}
            value={Math.min(100, report.score + 2)}
            riskLevel={report.riskLevel}
          />
          <SignalBar
            variant="panel"
            label={t("signals.SCAMBERT")}
            value={report.score}
            riskLevel={report.riskLevel}
          />
          <SignalBar
            variant="panel"
            label={t("signals.LINK_REPUTATION")}
            value={Math.max(report.score - 6, 48)}
            riskLevel={report.riskLevel}
          />
        </div>
        <p class="analysis-note">
          <HelpCircle size={14} /> {t("reportDetail.analysisNote")}
        </p>
      </section>
    </div>

    <section class="similar-section">
      <div class="section-title-row">
        <h2>{t("reportDetail.similarReports")}</h2>
        <a href={resolve("/community")}>
          {t("reportDetail.viewAll")} <ArrowRight size={14} />
        </a>
      </div>
      <div class="similar-row">
        {#each related as item (item.id)}
          <ReportCard report={item} compact />
        {/each}
      </div>
    </section>

    <section class="panel comments-section">
      <div class="comments-heading">
        <div>
          <h2>{t("reportDetail.discussion")}</h2>
          <p>{t("community.commentsCount", { count: comments.length })}</p>
        </div>
        <MessageCircle size={20} />
      </div>

      <div class="comment-compose">
        <span>
          <UserRound size={18} />
        </span>
        <textarea
          bind:value={commentText}
          placeholder={t("reportDetail.commentPlaceholder")}
        ></textarea>
        <button
          type="button"
          onclick={postComment}
          disabled={!commentText.trim()}
          aria-label={t("community.comment")}
        >
          <Send size={16} />
        </button>
      </div>

      <div class="comment-list">
        {#each comments as item (item.id)}
          <CommentItem comment={item} />
        {/each}
      </div>
    </section>

    <div class="sticky-report-actions panel">
      <button
        type="button"
        class="report-action"
        class:active={gotToo}
        onclick={() => {
          gotToo = !gotToo;
          appState.toast(gotToo ? t("toast.confirmed") : t("toast.removed"));
        }}
      >
        <UsersRound size={16} /> {t("community.iGotThisToo")}
      </button>
      <button
        type="button"
        class="report-action"
        class:active={helpful}
        onclick={() => (helpful = !helpful)}
      >
        <ThumbsUp size={16} /> {t("community.helpful")}
      </button>
      <button type="button" class="report-action" onclick={shareReport}>
        <Share2 size={16} /> {t("reportDetail.share")}
      </button>
      <button
        type="button"
        class="report-action"
        onclick={() => appState.toast(t("toast.reportedForReview"))}
      >
        <Flag size={16} /> {t("community.reportPost")}
      </button>
    </div>
  </div>
{/if}
