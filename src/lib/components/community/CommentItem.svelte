<script lang="ts">
  import { ShieldCheck, ThumbsUp, UserRound } from "@lucide/svelte";
  import type { Comment } from "#lib/api";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";

  let { comment }: { comment: Comment } = $props();

  let helpful = $state(false);
  const timeLabel = $derived(i18n.formatRelativeTime(comment.createdAt));
  const authorDisplay = $derived(
    comment.author === "You" ? t("community.you") : comment.author,
  );
</script>

<article class="comment-item" class:moderator={comment.moderator}>
  <span class="comment-avatar">
    {#if comment.moderator}
      <ShieldCheck size={18} />
    {:else}
      <UserRound size={18} />
    {/if}
  </span>
  <div>
    <div class="comment-author">
      <strong>{authorDisplay}</strong>
      {#if comment.moderator}
        <span>{t("reportDetail.moderatorBadge")}</span>
      {/if}
      <small>{timeLabel}</small>
    </div>
    <p>{comment.text}</p>
    <div>
      <button type="button" class:active={helpful} onclick={() => (helpful = !helpful)}>
        <ThumbsUp size={13} /> {t("community.helpful")}{helpful ? " · 1" : ""}
      </button>
      <button type="button">{t("reportDetail.reply")}</button>
    </div>
  </div>
</article>
