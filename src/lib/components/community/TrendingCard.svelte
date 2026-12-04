<script lang="ts">
  import { ArrowRight, TrendingUp } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let { typeLabel, count }: { typeLabel: string; count: number } = $props();
</script>

<article class="trending-card">
  <span>
    <TrendingUp size={16} />
  </span>
  <div>
    <strong>{typeLabel}</strong>
    <small>{t("community.trendingCount", { count })}</small>
  </div>
  <ArrowRight size={15} />
</article>
