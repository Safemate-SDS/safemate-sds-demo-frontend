<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { stripBase } from "#lib/paths.ts";
  import {
    Bot,
    ChevronRight,
    CircleUserRound,
    Crown,
    FileSearch,
    Globe2,
    History,
    LogOut,
    Smartphone,
    UserPlus,
  } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";
  import { authStore } from "#lib/state/auth.svelte.ts";
  import LanguageSwitcher from "./LanguageSwitcher.svelte";
  import BrandLogo from "./BrandLogo.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";

  let menuOpen = $state(false);
  let wrapEl = $state<HTMLDivElement | null>(null);
  let triggerEl = $state<HTMLButtonElement | null>(null);

  const pathname = $derived(stripBase(page.url.pathname));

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
    <a href={resolve("/")} class="brand" aria-label={t("nav.homeAria")}>
      <BrandLogo />
    </a>

    <nav class="desktop-nav" aria-label={t("nav.mainAria")}>
      <a
        href={resolve("/")}
        class:active={pathname === "/"}
        aria-current={pathname === "/" ? "page" : undefined}
      >
        {t("nav.home")}
      </a>
      <a
        href={resolve("/analyze")}
        class:active={pathname.startsWith("/analyze")}
        aria-current={pathname.startsWith("/analyze") ? "page" : undefined}
      >
        {t("nav.analyze")}
      </a>
      <a
        href={resolve("/community")}
        class:active={pathname.startsWith("/community")}
        aria-current={pathname.startsWith("/community") ? "page" : undefined}
      >
        {t("nav.community")}
        <span class="new-dot" aria-label={t("nav.newReportsAria")}></span>
      </a>
      <a
        href={resolve("/guide")}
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
          class:signed-in={authStore.isRegistered}
          aria-label={t("nav.openProfileMenu")}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onclick={() => (menuOpen = !menuOpen)}
        >
          {#if authStore.user}
            <span class="avatar-initial" aria-hidden="true">
              {authStore.user.name.slice(0, 1).toUpperCase()}
            </span>
          {:else}
            <CircleUserRound size={22} />
          {/if}
        </button>

        {#if menuOpen}
          <div class="avatar-menu panel" role="menu">
            {#if authStore.user}
              <button
                type="button"
                class="avatar-account-box avatar-profile-btn"
                role="menuitem"
                onclick={() => {
                  closeMenu(false);
                  authStore.openProfileModal();
                }}
              >
                <div class="avatar-account-meta">
                  <strong>{authStore.user.name}</strong>
                  <span>{authStore.user.email}</span>
                </div>
                <div class="avatar-account-footer">
                  <span class="plan-pill normal">{t("nav.normalPlan")}</span>
                  <ChevronRight size={14} class="avatar-profile-chevron" />
                </div>
              </button>
            {:else}
              <div class="avatar-account-box">
                <div class="avatar-account-meta">
                  <strong>{t("nav.guestAccount")}</strong>
                  <span>{t("nav.guestAllowance")}</span>
                </div>
                <button
                  type="button"
                  class="avatar-register-btn"
                  role="menuitem"
                  onclick={() => {
                    closeMenu(false);
                    authStore.openAuthModal("register");
                  }}
                >
                  <UserPlus size={14} /> {t("nav.registerAccount")}
                </button>
              </div>
            {/if}

            <button
              type="button"
              class="avatar-menu-item"
              role="menuitem"
              onclick={() => {
                closeMenu(false);
                authStore.openPlansModal();
              }}
            >
              <Crown size={16} /> {t("nav.planUsage")}
            </button>
            {#if authStore.isRegistered}
              <a href={resolve("/history")} role="menuitem" onclick={() => closeMenu(false)}>
                <History size={16} /> {t("nav.history")}
              </a>
            {/if}
            <a href={resolve("/my-reports")} role="menuitem" onclick={() => closeMenu(false)}>
              <FileSearch size={16} /> {t("nav.myReports")}
            </a>

            <div class="avatar-menu-divider" role="separator"></div>

            <button
              type="button"
              class="avatar-menu-item"
              role="menuitem"
              onclick={() => {
                closeMenu(false);
                authStore.openTelegramModal();
              }}
            >
              <Bot size={16} /> {t("nav.tryTelegramBot")}
            </button>
            <button
              type="button"
              class="avatar-menu-item"
              role="menuitem"
              onclick={() => {
                closeMenu(false);
                authStore.openDownloadModal();
              }}
            >
              <Smartphone size={16} /> {t("nav.downloadApp")}
            </button>

            {#if authStore.isRegistered}
              <button
                type="button"
                class="avatar-menu-item danger"
                role="menuitem"
                onclick={() => {
                  closeMenu(false);
                  authStore.logout();
                  appState.toast(t("toast.signedOut"));
                }}
              >
                <LogOut size={16} /> {t("nav.signOut")}
              </button>
            {/if}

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
