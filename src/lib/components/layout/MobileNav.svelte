<script lang="ts">
  import { page } from "$app/state";
  import { FileSearch, History, Shield, UsersRound } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  const pathname = $derived(page.url.pathname);
</script>

<nav class="mobile-nav" aria-label={t("nav.mobileAria")}>
  <a href="/" class:active={pathname === "/"} aria-current={pathname === "/" ? "page" : undefined}>
    <Shield size={21} />
    <span>{t("nav.analyze")}</span>
  </a>
  <a
    href="/history"
    class:active={pathname.startsWith("/history")}
    aria-current={pathname.startsWith("/history") ? "page" : undefined}
  >
    <History size={21} />
    <span>{t("nav.history")}</span>
  </a>
  <span class="fab-nav-slot" aria-hidden="true"></span>
  <a
    href="/community"
    class:active={pathname.startsWith("/community")}
    aria-current={pathname.startsWith("/community") ? "page" : undefined}
  >
    <span class="mobile-icon">
      <UsersRound size={21} />
      <i class="new-dot" aria-label={t("nav.newReportsAria")}></i>
    </span>
    <span>{t("nav.community")}</span>
  </a>
  <a
    href="/guide"
    class:active={pathname.startsWith("/guide")}
    aria-current={pathname.startsWith("/guide") ? "page" : undefined}
  >
    <FileSearch size={21} />
    <span>{t("nav.guide")}</span>
  </a>
</nav>
