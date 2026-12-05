<script lang="ts">
  import { resolve } from "$app/paths";
  import {
    AlertTriangle,
    Bookmark,
    Copy,
    Ellipsis,
    Flag,
    MessageCircle,
    ThumbsUp,
    UsersRound,
  } from "@lucide/svelte";
  import type { Report } from "#lib/api";
  import RiskBadge from "#lib/components/analysis/RiskBadge.svelte";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";
  import ChannelTag from "./ChannelTag.svelte";
  import StatusBadge from "./StatusBadge.svelte";

  let {
    report,
    compact = false,
    full = false,
    previewOnly = false,
  }: {
    report: Report;
    compact?: boolean;
    full?: boolean;
    previewOnly?: boolean;
  } = $props();

  let gotToo = $state(false);
  let helpful = $state(false);
  let bookmarked = $state(false);
  let menuOpen = $state(false);
  let moreWrapEl = $state<HTMLDivElement | null>(null);

  const timeLabel = $derived(i18n.formatRelativeTime(report.createdAt));
  const authorDisplay = $derived(
    report.author === "Anonymous"
      ? t("community.anonymous")
      : report.author === "You"
        ? t("community.you")
        : report.author,
  );

  $effect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (moreWrapEl && !moreWrapEl.contains(event.target as Node)) {
        menuOpen = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") menuOpen = false;
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  async function toggleGot() {
    if (previewOnly) return;
    const next = !gotToo;
    gotToo = next;
    await appState.updateReport(report.id, { gotToo: report.gotToo + (next ? 1 : -1) });
    appState.toast(next ? t("toast.confirmedReport") : t("toast.removedFromReports"));
  }

  async function toggleHelpful() {
    if (previewOnly) return;
    const next = !helpful;
    helpful = next;
    await appState.updateReport(report.id, { helpful: report.helpful + (next ? 1 : -1) });
    appState.toast(next ? t("toast.markedHelpful") : t("toast.helpfulRemoved"));
  }

  function toggleBookmark() {
    if (previewOnly) return;
    bookmarked = !bookmarked;
    appState.toast(bookmarked ? t("toast.reportBookmarked") : t("toast.bookmarkRemoved"));
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(report.message);
    } catch {
      // Embedded preview fallback.
    }
    menuOpen = false;
    appState.toast(t("toast.reportTextCopied"));
  }
</script>

<article class="panel report-card" class:compact class:full>
  <div class="report-card-top">
    <div>
      <RiskBadge riskLevel={report.riskLevel} />
      <span class="type-chip community-type">{t(`scamType.${report.scamType}`)}</span>
    </div>
    <div class="report-status-menu">
      <StatusBadge status={report.status} />
      {#if !compact && !previewOnly}
        <div class="more-wrap" bind:this={moreWrapEl}>
          <button
            type="button"
            class="icon-button"
            aria-label={t("community.moreActions")}
            aria-expanded={menuOpen}
            onclick={() => (menuOpen = !menuOpen)}
          >
            <Ellipsis size={18} />
          </button>
          {#if menuOpen}
            <div class="more-menu panel" role="menu">
              <button
                type="button"
                role="menuitem"
                onclick={() => {
                  menuOpen = false;
                  appState.toast(t("toast.reportedForReview"));
                }}
              >
                <Flag size={14} /> {t("community.reportPost")}
              </button>
              <button type="button" role="menuitem" onclick={copyText}>
                <Copy size={14} /> {t("community.copyText")}
              </button>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>

  {#if previewOnly}
    <p class="report-message">“{report.message}”</p>
  {:else}
    <a href={resolve("/community/report/[id]", { id: report.id })} class="report-message">
      “{report.message}”
    </a>
  {/if}

  {#if full && report.description}
    <p class="report-description">{report.description}</p>
  {/if}

  {#if full}
    <div class="red-flag-chips">
      {#each report.redFlags as flag (flag)}
        <span>
          <AlertTriangle size={12} /> {t(`redFlags.${flag}`)}
        </span>
      {/each}
    </div>
  {/if}

  <div class="report-meta-primary">
    <ChannelTag channel={report.channel} />
    <span>{t("community.reportedPrefix", { time: timeLabel })}</span>
    <span>{t("community.byAuthor", { author: authorDisplay })}</span>
  </div>

  {#if !compact}
    <div class="report-meta">
      <span>
        <UsersRound size={14} /> {t("community.gotTooCount", { count: report.gotToo })}
      </span>
      <span>
        <MessageCircle size={14} /> {t("community.commentsCount", { count: report.commentsCount })}
      </span>
    </div>
    <div class="report-actions">
      <button type="button" class="report-action" class:active={gotToo} onclick={toggleGot}>
        <UsersRound size={15} /> {t("community.iGotThisToo")}
      </button>
      <button type="button" class="report-action" class:active={helpful} onclick={toggleHelpful}>
        <ThumbsUp size={15} /> {report.helpful}
      </button>
      {#if previewOnly}
        <span class="report-action">
          <MessageCircle size={15} /> {t("community.comment")}
        </span>
      {:else}
        <a class="report-action" href={resolve("/community/report/[id]", { id: report.id })}>
          <MessageCircle size={15} /> {t("community.comment")}
        </a>
      {/if}
      <button
        type="button"
        class="report-action"
        class:active={bookmarked}
        aria-label={t("community.bookmarkAria")}
        onclick={toggleBookmark}
      >
        <Bookmark size={16} fill={bookmarked ? "currentColor" : "none"} />
      </button>
    </div>
  {/if}
</article>
