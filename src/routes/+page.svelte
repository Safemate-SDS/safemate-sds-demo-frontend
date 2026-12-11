<script lang="ts">
  import { resolve } from "$app/paths";
  import {
    ArrowRight,
    Bot,
    FileSearch,
    Image,
    Link2,
    MessageSquareText,
    ShieldAlert,
    ShieldCheck,
    UsersRound,
  } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";
  import { authStore } from "#lib/state/auth.svelte.ts";

  const checkOptions = [
    {
      tab: "message" as const,
      titleKey: "home.cards.messageTitle",
      descKey: "home.cards.messageDesc",
      btnKey: "home.cards.messageBtn",
      icon: MessageSquareText,
    },
    {
      tab: "url" as const,
      titleKey: "home.cards.urlTitle",
      descKey: "home.cards.urlDesc",
      btnKey: "home.cards.urlBtn",
      icon: Link2,
    },
    {
      tab: "screenshot" as const,
      titleKey: "home.cards.screenshotTitle",
      descKey: "home.cards.screenshotDesc",
      btnKey: "home.cards.screenshotBtn",
      icon: Image,
    },
  ];
</script>

<div class="simple-user-home">
  <section class="container simple-user-hero">
    <span class="eyebrow">
      <ShieldCheck size={15} /> {t("home.eyebrow")}
    </span>
    <h1>{t("home.title")}</h1>
    <p>{t("home.subtitle")}</p>

    <div class="simple-user-ctas">
      <a href={resolve("/analyze")} class="button primary">
        {t("home.primaryCta")} <ArrowRight size={17} />
      </a>
      <a href={resolve("/guide")} class="button secondary">
        <FileSearch size={17} /> {t("home.secondaryCta")}
      </a>
    </div>
  </section>

  <section class="container simple-user-grid" aria-label={t("home.primaryCta")}>
    {#each checkOptions as option (option.tab)}
      {@const Icon = option.icon}
      <article class="panel simple-user-card">
        <span class="simple-user-icon">
          <Icon size={21} />
        </span>
        <h2>{t(option.titleKey)}</h2>
        <p>{t(option.descKey)}</p>
        <button
          type="button"
          class="simple-user-link"
          onclick={() => appState.openQuickAnalyze({ tab: option.tab, focusInput: true })}
        >
          {t(option.btnKey)} <ArrowRight size={15} />
        </button>
      </article>
    {/each}
  </section>

  <section class="container simple-user-banner-wrap">
    <div class="panel simple-user-banner">
      <div>
        <h2>{t("home.communityBanner.title")}</h2>
        <p>{t("home.communityBanner.desc")}</p>
      </div>
      <div class="simple-user-banner-actions">
        <a href={resolve("/community")} class="button secondary">
          <UsersRound size={16} /> {t("home.communityBanner.communityBtn")}
        </a>
        <button
          type="button"
          class="button ghost"
          onclick={() => authStore.openTelegramModal()}
        >
          <Bot size={16} /> {t("home.communityBanner.telegramBtn")}
        </button>
      </div>
    </div>
  </section>

  <p class="disclaimer container">
    <ShieldAlert size={15} /> {t("home.disclaimer")}
  </p>
</div>
