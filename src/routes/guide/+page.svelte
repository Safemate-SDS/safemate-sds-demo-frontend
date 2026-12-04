<script lang="ts">
  import {
    BadgeDollarSign,
    BriefcaseBusiness,
    Gift,
    HeartHandshake,
    Landmark,
    LockKeyhole,
    Shield,
    ShieldCheck,
    type LucideIcon,
  } from "@lucide/svelte";
  import GuideCard from "#lib/components/guide/GuideCard.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  const guideEntries: { key: string; icon: LucideIcon }[] = [
    { key: "fakeBankSms", icon: Landmark },
    { key: "otpTheft", icon: LockKeyhole },
    { key: "investmentScams", icon: BadgeDollarSign },
    { key: "fakeJobs", icon: BriefcaseBusiness },
    { key: "lotteryPrize", icon: Gift },
    { key: "romanceScams", icon: HeartHandshake },
  ];
</script>

<div class="container page guide-page">
  <div class="page-heading">
    <div>
      <span class="eyebrow">
        <ShieldCheck size={15} /> {t("guide.eyebrow")}
      </span>
      <h1>{t("guide.title")}</h1>
      <p>{t("guide.subtitle")}</p>
    </div>
  </div>

  <div class="guide-callout">
    <span>
      <Shield size={26} />
    </span>
    <div>
      <strong>{t("guide.calloutTitle")}</strong>
      <p>{t("guide.calloutBody")}</p>
    </div>
  </div>

  <section class="guide-grid">
    {#each guideEntries as entry (entry.key)}
      <GuideCard guideKey={entry.key} Icon={entry.icon} />
    {/each}
  </section>
</div>
