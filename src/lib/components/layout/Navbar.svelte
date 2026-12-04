<script lang="ts">
  import { page } from "$app/state";
  import { CircleUserRound, FileSearch, Globe2, ShieldCheck } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import LanguageSwitcher from "./LanguageSwitcher.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";

  let menuOpen = $state(false);
  let wrapEl = $state<HTMLDivElement | null>(null);
  let triggerEl = $state<HTMLButtonElement | null>(null);

  const pathname = $derived(page.url.pathname);

  function closeMenu(restoreFocus = false) {
    menuOpen = false;
    if (restoreFocus) triggerEl?.focus();
  }

  $effect(() => {
    pathname;
    menuOpen = false;
  });

  $effect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapEl && !wrapEl.contains(event.target as Node)) {
        closeMenu(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  });
</script>

<header class="navbar">
  <div class="nav-inner">
    <a href="/" class="brand" aria-label={t("nav.homeAria")}>
      <img class="brand-logo" src="/safemate-logo.png" alt="SafeMate" />
    </a>

    <nav class="desktop-nav" aria-label={t("nav.mainAria")}>
      <a href="/" class:active={pathname === "/"} aria-current={pathname === "/" ? "page" : undefined}>
        {t("nav.analyze")}
      </a>
      <a
        href="/history"
        class:active={pathname.startsWith("/history")}
        aria-current={pathname.startsWith("/history") ? "page" : undefined}
      >
        {t("nav.history")}
      </a>
      <a
        href="/community"
        class:active={pathname.startsWith("/community")}
        aria-current={pathname.startsWith("/community") ? "page" : undefined}
      >
        {t("nav.community")}
        <span class="new-dot" aria-label={t("nav.newReportsAria")}></span>
      </a>
      <a
        href="/guide"
        class:active={pathname.startsWith("/guide")}
        aria-current={pathname.startsWith("/guide") ? "page" : undefined}
      >
        {t("nav.scamGuide")}
      </a>
    </nav>

    <div class="nav-actions">
      <ThemeToggle />
      <LanguageSwitcher />

      <div class="avatar-wrap" bind:this={wrapEl}>
        <button
          bind:this={triggerEl}
          type="button"
          class="avatar"
          aria-label={t("nav.openProfileMenu")}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onclick={() => (menuOpen = !menuOpen)}
        >
          <CircleUserRound size={22} />
        </button>

        {#if menuOpen}
          <div class="avatar-menu panel" role="menu">
            <a href="/my-reports" role="menuitem" onclick={() => closeMenu(false)}>
              <FileSearch size={16} /> {t("nav.myReports")}
            </a>
            <a href="/moderation" role="menuitem" onclick={() => closeMenu(false)}>
              <ShieldCheck size={16} /> {t("nav.moderator")} <span>{t("nav.demoBadge")}</span>
            </a>
            <div class="menu-settings">
              <div>
                <Globe2 size={16} /> {t("nav.settings")}
              </div>
              <ThemeToggle compact />
              <LanguageSwitcher compact />
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</header>
