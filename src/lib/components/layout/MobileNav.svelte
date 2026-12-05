<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { FileSearch, History, Shield, UsersRound } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { stripBase } from "#lib/paths.ts";

  const pathname = $derived(stripBase(page.url.pathname));
</script>

<nav class="mobile-nav" aria-label={t("nav.mobileAria")}>
  <a
    href={resolve("/")}
    class:active={pathname === "/"}
    aria-current={pathname === "/" ? "page" : undefined}
  >
    <Shield size={21} />
    <span>{t("nav.analyze")}</span>
  </a>
  <a
    href={resolve("/history")}
    class:active={pathname.startsWith("/history")}
    aria-current={pathname.startsWith("/history") ? "page" : undefined}
  >
    <History size={21} />
    <span>{t("nav.history")}</span>
  </a>
  <span class="fab-nav-slot" aria-hidden="true"></span>
  <a
    href={resolve("/community")}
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
    href={resolve("/guide")}
    class:active={pathname.startsWith("/guide")}
    aria-current={pathname.startsWith("/guide") ? "page" : undefined}
  >
    <FileSearch size={21} />
    <span>{t("nav.guide")}</span>
  </a>
</nav>
