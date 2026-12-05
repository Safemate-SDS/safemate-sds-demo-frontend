<script lang="ts">
  import { resolve } from "$app/paths";
  import { Check, ChevronDown, Megaphone, Search, UsersRound } from "@lucide/svelte";
  import { Select } from "bits-ui";
  import type { Report } from "#lib/api";
  import CommunitySidebar from "#lib/components/community/CommunitySidebar.svelte";
  import ReportCard from "#lib/components/community/ReportCard.svelte";
  import TrendingCard from "#lib/components/community/TrendingCard.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  type ScamFilter = "ALL" | Report["scamType"];
  type SortOption = "newest" | "mostReported" | "mostHelpful";

  const scamTypes: ScamFilter[] = [
    "ALL",
    "BANK_PHISHING",
    "FAKE_PRIZE",
    "JOB_SCAM",
    "INVESTMENT",
    "ROMANCE",
    "OTHER",
  ];

  let filter = $state<ScamFilter>("ALL");
  let sort = $state<SortOption>("newest");
  let query = $state("");
  let verifiedOnly = $state(false);

  const sortOptions: { value: SortOption; labelKey: string }[] = [
    { value: "newest", labelKey: "community.sortNewest" },
    { value: "mostReported", labelKey: "community.sortMostReported" },
    { value: "mostHelpful", labelKey: "community.sortMostHelpful" },
  ];
  const sortLabel = $derived(
    t(sortOptions.find((o) => o.value === sort)?.labelKey ?? "community.sortNewest"),
  );

  $effect(() => {
    void appState.ensureReports();
  });

  const visible = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const items = appState.reports.filter((report) => {
      if (report.status === "rejected") return false;
      if (filter !== "ALL" && report.scamType !== filter) return false;
      if (verifiedOnly && report.status !== "verified") return false;
      if (!q) return true;
      const localizedType = t(`scamType.${report.scamType}`).toLowerCase();
      return report.message.toLowerCase().includes(q) || localizedType.includes(q);
    });

    if (sort === "mostReported") return [...items].sort((a, b) => b.gotToo - a.gotToo);
    if (sort === "mostHelpful") return [...items].sort((a, b) => b.helpful - a.helpful);
    return items;
  });
</script>

<div class="container page community-page">
  <div class="community-heading">
    <div>
      <span class="eyebrow">
        <UsersRound size={15} /> {t("community.eyebrow")}
      </span>
      <h1>{t("community.title")}</h1>
      <p>{t("community.subtitle")}</p>
    </div>
    <a href={resolve("/community/report")} class="button primary report-cta">
      <Megaphone size={17} /> {t("community.reportCta")}
    </a>
  </div>

  <section class="trending-section">
    <div class="mini-heading">
      <span>{t("community.trendingTitle")}</span>
      <small>{t("community.trendingSubtitle")}</small>
    </div>
    <div class="trending-row">
      <TrendingCard typeLabel={t("community.trendingTypes.fakeBankSms")} count={128} />
      <TrendingCard typeLabel={t("community.trendingTypes.jobScams")} count={94} />
      <TrendingCard typeLabel={t("community.trendingTypes.fakePrizes")} count={76} />
      <TrendingCard typeLabel={t("community.trendingTypes.investment")} count={53} />
    </div>
  </section>

  <section class="community-filters panel">
    <div class="filter-chips">
      {#each scamTypes as item (item)}
        <button
          type="button"
          class:active={filter === item}
          onclick={() => (filter = item)}
        >
          {item === "ALL" ? t("community.filterAll") : t(`scamType.${item}`)}
        </button>
      {/each}
    </div>
    <div class="filter-tools">
      <label class="verified-toggle">
        <input type="checkbox" bind:checked={verifiedOnly} />
        <span></span> {t("community.verifiedOnly")}
      </label>
      <Select.Root
        type="single"
        bind:value={sort}
        items={sortOptions.map((o) => ({ value: o.value, label: t(o.labelKey) }))}
      >
        <Select.Trigger class="select-wrap select-trigger" aria-label={t("community.sortNewest")}>
          <span>{sortLabel}</span>
          <ChevronDown size={14} />
        </Select.Trigger>
        <Select.Portal>
          <Select.Content class="select-content panel" sideOffset={6}>
            <Select.Viewport>
              {#each sortOptions as option (option.value)}
                <Select.Item
                  class="select-item"
                  value={option.value}
                  label={t(option.labelKey)}
                >
                  {#snippet children({ selected })}
                    <span>{t(option.labelKey)}</span>
                    {#if selected}
                      <Check size={13} />
                    {/if}
                  {/snippet}
                </Select.Item>
              {/each}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
      <label class="search-input community-search">
        <Search size={16} />
        <input bind:value={query} placeholder={t("community.searchPlaceholder")} />
      </label>
    </div>
  </section>

  <div class="community-layout">
    <div class="feed-grid">
      {#if visible.length > 0}
        {#each visible as report (report.id)}
          <ReportCard {report} />
        {/each}
      {:else}
        <div class="panel community-empty">
          <Search size={27} />
          <h2>{t("community.emptyTitle")}</h2>
          <p>{t("community.emptyDesc")}</p>
          <button
            type="button"
            class="button secondary"
            onclick={() => {
              query = "";
              filter = "ALL";
              verifiedOnly = false;
            }}
          >
            {t("community.clearFilters")}
          </button>
        </div>
      {/if}
    </div>
    <CommunitySidebar />
  </div>
</div>
