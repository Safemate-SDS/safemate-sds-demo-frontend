<script lang="ts">
  import { resolve } from "$app/paths";
  import { History, Search } from "@lucide/svelte";
  import type { RiskLevel } from "#lib/api";
  import HistoryRow from "#lib/components/history/HistoryRow.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  type FilterOption = "all" | RiskLevel;
  const filterOptions: FilterOption[] = ["all", "SCAM", "WARNING", "LOW_RISK"];

  let filter = $state<FilterOption>("all");
  let query = $state("");

  $effect(() => {
    void appState.ensureHistory();
  });

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return appState.history.filter((check) => {
      if (filter !== "all" && check.riskLevel !== filter) return false;
      if (!q) return true;
      const localizedType = t(`scamType.${check.scamType}`).toLowerCase();
      return check.content.toLowerCase().includes(q) || localizedType.includes(q);
    });
  });
</script>

<div class="container page">
  <div class="page-heading">
    <div>
      <span class="eyebrow">
        <History size={15} /> {t("history.eyebrow")}
      </span>
      <h1>{t("history.title")}</h1>
      <p>{t("history.subtitle")}</p>
    </div>
    <span class="count-pill">{t("history.count", { count: appState.history.length })}</span>
  </div>

  <div class="history-tools">
    <label class="search-input">
      <Search size={18} />
      <input
        bind:value={query}
        placeholder={t("history.searchPlaceholder")}
        aria-label={t("history.searchAria")}
      />
    </label>
    <div class="filters">
      {#each filterOptions as item (item)}
        <button
          type="button"
          class:active={filter === item}
          onclick={() => (filter = item)}
        >
          {t(`history.filters.${item}`)}
        </button>
      {/each}
    </div>
  </div>

  <section class="panel history-list">
    {#if filtered.length > 0}
      {#each filtered as check (check.id)}
        <HistoryRow {check} />
      {/each}
    {:else}
      <div class="empty-state">
        <span>
          <Search size={28} />
        </span>
        <h2>{t("history.emptyTitle")}</h2>
        <p>{t("history.emptyDesc")}</p>
        <a class="button primary" href={resolve("/")}>{t("history.emptyCta")}</a>
      </div>
    {/if}
  </section>
</div>
