<script lang="ts">
  import { browser } from "$app/env";
  import { page } from "$app/state";
  import { stripBase } from "#lib/paths.ts";
  import AccountModals from "#lib/components/account/AccountModals.svelte";
  import BackgroundResultToast from "#lib/components/layout/BackgroundResultToast.svelte";
  import MobileNav from "#lib/components/layout/MobileNav.svelte";
  import Navbar from "#lib/components/layout/Navbar.svelte";
  import Toast from "#lib/components/layout/Toast.svelte";
  import QuickActionsFab from "#lib/components/quick-actions/QuickActionsFab.svelte";
  import { i18n } from "#lib/i18n/index.svelte.ts";
  import { authStore } from "#lib/state/auth.svelte.ts";
  import { themeStore } from "#lib/state/theme.svelte.ts";
  import "../app.css";

  let { children } = $props();

  const pathname = $derived(stripBase(page.url.pathname));
  const overlayActive = $derived(
    pathname.startsWith("/analysis/") || pathname.startsWith("/result/"),
  );

  $effect(() => {
    if (!browser) return;
    authStore.hydrate();
  });

  $effect(() => {
    if (!browser) return;
    document.documentElement.lang = i18n.language;
  });

  $effect(() => {
    if (!browser) return;
    document.documentElement.dataset.theme = themeStore.theme;
    document.documentElement.style.colorScheme = themeStore.theme;
  });

  $effect(() => {
    if (!browser) return;
    document.body.classList.toggle("analysis-overlay-open", overlayActive);
    return () => {
      document.body.classList.remove("analysis-overlay-open");
    };
  });
</script>

<div class="app">
  <Navbar />
  <main>
    {@render children()}
  </main>
  <MobileNav />
  <QuickActionsFab />
  <AccountModals />
  <Toast />
  <BackgroundResultToast />
</div>
