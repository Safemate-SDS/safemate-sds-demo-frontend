<script lang="ts">
  import { BadgeCheck, BarChart3, LockKeyhole, UsersRound } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import StatCard from "./StatCard.svelte";

  const contributors = [
    { initials: "AP", name: "Anonymous Panda", count: 128 },
    { initials: "UK", name: "User_Khmer21", count: 94 },
    { initials: "AL", name: "Anonymous Lotus", count: 76 },
  ];
</script>

<aside class="community-sidebar">
  <section class="panel sidebar-section">
    <h3>
      <BarChart3 size={17} /> {t("community.statsTitle")}
    </h3>
    <div class="stats-grid">
      <StatCard value="42" label={t("community.reportsToday")} />
      <StatCard value="1,284" label={t("community.verifiedMonth")} />
    </div>
  </section>

  <section class="panel sidebar-section">
    <h3>
      <UsersRound size={17} /> {t("community.contributorsTitle")}
    </h3>
    {#each contributors as contributor (contributor.name)}
      <div class="contributor">
        <span>{contributor.initials}</span>
        <div>
          <strong>{contributor.name}</strong>
          <small>{t("community.helpedCount", { count: contributor.count })}</small>
        </div>
        <BadgeCheck size={16} />
      </div>
    {/each}
  </section>

  <section class="safety-note">
    <LockKeyhole size={19} />
    <p>
      <strong>{t("community.privacyTitle")}</strong>
      {t("community.privacyBody")}
    </p>
  </section>
</aside>
