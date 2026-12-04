<script lang="ts">
  import { browser } from "$app/env";
  import { page } from "$app/state";
  import {
    Clipboard,
    Image,
    Link2,
    Megaphone,
    MessageSquareText,
    Plus,
    X,
    type LucideIcon,
  } from "@lucide/svelte";
  import { fade, fly } from "svelte/transition";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  type ActionId = "message" | "url" | "screenshot" | "report";
  interface QuickAction {
    id: ActionId;
    labelKey: string;
    hintKey: string;
    Icon: LucideIcon;
    primary?: boolean;
  }

  const standardActions: QuickAction[] = [
    {
      id: "message",
      labelKey: "quickActions.checkMessage",
      hintKey: "quickActions.checkMessageHint",
      Icon: MessageSquareText,
    },
    {
      id: "url",
      labelKey: "quickActions.checkLink",
      hintKey: "quickActions.checkLinkHint",
      Icon: Link2,
    },
    {
      id: "screenshot",
      labelKey: "quickActions.uploadScreenshot",
      hintKey: "quickActions.uploadScreenshotHint",
      Icon: Image,
    },
    {
      id: "report",
      labelKey: "quickActions.reportScam",
      hintKey: "quickActions.reportScamHint",
      Icon: Megaphone,
    },
  ];

  let open = $state(false);
  let scrollHidden = $state(false);
  let keyboardOpen = $state(false);
  let firstHint = $state(false);

  let triggerEl = $state<HTMLButtonElement | null>(null);
  let desktopFirstEl = $state<HTMLButtonElement | null>(null);
  let mobileFirstEl = $state<HTMLButtonElement | null>(null);
  let lastScroll = 0;

  const pathname = $derived(page.url.pathname);
  const formOpen = $derived(pathname === "/community/report");
  const overlayOpen = $derived(pathname.startsWith("/analysis/") || pathname.startsWith("/result/"));
  const hidden = $derived(formOpen || overlayOpen || keyboardOpen || scrollHidden);

  const actions = $derived.by(() => {
    let order: QuickAction[] = standardActions.map((a) => ({ ...a }));
    const prioritize = (id: ActionId) => {
      const selected = order.find((a) => a.id === id);
      if (!selected) return;
      order = [{ ...selected, primary: true }, ...order.filter((a) => a.id !== id)];
    };

    if (pathname === "/") {
      order = order.filter((a) => a.id !== appState.activeAnalyzeTab);
      prioritize(order.some((a) => a.id === "screenshot") ? "screenshot" : order[0].id);
    } else if (
      pathname.startsWith("/community") ||
      pathname === "/my-reports" ||
      pathname === "/moderation"
    ) {
      prioritize("report");
    } else {
      prioritize("message");
    }
    return order;
  });

  // Show first-visit pulse & hint once per session
  $effect(() => {
    if (!browser) return;
    try {
      if (!sessionStorage.getItem("safemate-fab-seen")) {
        sessionStorage.setItem("safemate-fab-seen", "true");
        firstHint = true;
        const timer = setTimeout(() => {
          firstHint = false;
        }, 5000);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors.
    }
  });

  // Close menu on route change
  $effect(() => {
    pathname;
    open = false;
  });

  // Detect virtual keyboard on mobile
  $effect(() => {
    if (!browser || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const checkKeyboard = () => {
      keyboardOpen = window.innerHeight - viewport.height > 150;
    };
    viewport.addEventListener("resize", checkKeyboard);
    return () => viewport.removeEventListener("resize", checkKeyboard);
  });

  // Hide FAB while scrolling down on mobile
  $effect(() => {
    if (!browser) return;
    const onScroll = () => {
      if (window.innerWidth > 760 || open) {
        scrollHidden = false;
        return;
      }
      const next = window.scrollY;
      scrollHidden = next > lastScroll && next > 90;
      lastScroll = next;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  // Global keyboard shortcuts ("N" to open on desktop, Escape to close)
  $effect(() => {
    if (!browser) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target && (/INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable);
      if (event.key.toLowerCase() === "n" && !isTyping && window.innerWidth > 760 && !hidden) {
        event.preventDefault();
        open = true;
      }
      if (event.key === "Escape" && open) {
        event.preventDefault();
        close(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Focus first menu item when opened
  $effect(() => {
    if (!open || !browser) return;
    const timer = setTimeout(() => {
      if (window.innerWidth <= 760) {
        mobileFirstEl?.focus();
      } else {
        desktopFirstEl?.focus();
      }
    }, 20);
    return () => clearTimeout(timer);
  });

  function close(restoreFocus = true) {
    open = false;
    if (restoreFocus) triggerEl?.focus();
  }

  function runAction(action: QuickAction) {
    close(false);
    if (action.id === "report") {
      appState.openReportWithPrefill();
      return;
    }
    appState.openQuickAnalyze({ tab: action.id, focusInput: true });
  }

  async function pasteAndAnalyze() {
    let text =
      "URGENT: Your bank account has been suspended. Verify now at http://abc-bank-secure.xyz";
    try {
      const clip = await navigator.clipboard?.readText();
      if (clip && clip.trim()) text = clip.trim();
    } catch {
      // Clipboard read may require permission; fall back to sample text.
    }
    close(false);
    appState.toast(t("toast.pastedFromClipboard"));
    appState.openQuickAnalyze({ tab: "message", value: text, autoAnalyze: true });
  }

  function trapKeys(event: KeyboardEvent & { currentTarget: HTMLElement }) {
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
    ).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      items[(current + 1 + items.length) % items.length]?.focus();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      items[(current - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Tab") {
      event.preventDefault();
      items[(current + (event.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
    }
  }
</script>

{#if !formOpen}
  {#if open}
    <button
      type="button"
      class="quick-overlay"
      aria-label={t("quickActions.closeAria")}
      onclick={() => close(true)}
      transition:fade={{ duration: 160 }}
    ></button>
  {/if}

  <div class="fab-root" class:hidden class:open>
    {#if open}
      <section
        class="quick-action-menu panel"
        role="menu"
        tabindex="-1"
        onkeydown={trapKeys}
        transition:fly={{ y: 10, duration: 170 }}
      >
        <div class="quick-context">{t("quickActions.title")}</div>
        <button
          bind:this={desktopFirstEl}
          type="button"
          class="quick-paste-action"
          onclick={pasteAndAnalyze}
          role="menuitem"
        >
          <span><Clipboard size={19} /></span>
          <div>
            <strong>{t("quickActions.pasteAnalyze")}</strong>
            <small>{t("quickActions.pasteHint")}</small>
          </div>
        </button>
        <div class="quick-menu-divider"></div>
        {#each actions as action, index (action.id)}
          {@const Icon = action.Icon}
          <div class="quick-stagger" style={`--quick-index: ${index}`}>
            <button
              type="button"
              class="quick-action-item"
              class:primary={action.primary}
              onclick={() => runAction(action)}
              role="menuitem"
            >
              <span><Icon size={19} /></span>
              <div>
                <strong>{t(action.labelKey)}</strong>
                <small>{t(action.hintKey)}</small>
              </div>
            </button>
          </div>
        {/each}
      </section>

      <section
        class="quick-action-sheet panel"
        role="menu"
        tabindex="-1"
        onkeydown={trapKeys}
        transition:fly={{ y: 40, duration: 200 }}
      >
        <span class="sheet-handle"></span>
        <div class="sheet-heading">
          <div class="quick-context">{t("quickActions.title")}</div>
          <button
            type="button"
            onclick={() => close(true)}
            aria-label={t("quickActions.closeAria")}
          >
            <X size={19} />
          </button>
        </div>
        <button
          bind:this={mobileFirstEl}
          type="button"
          class="quick-paste-action"
          onclick={pasteAndAnalyze}
          role="menuitem"
        >
          <span><Clipboard size={19} /></span>
          <div>
            <strong>{t("quickActions.pasteAnalyze")}</strong>
            <small>{t("quickActions.pasteHint")}</small>
          </div>
        </button>
        <div class="quick-sheet-grid">
          {#each actions as action, index (action.id)}
            {@const Icon = action.Icon}
            <div class="quick-stagger" style={`--quick-index: ${index}`}>
              <button
                type="button"
                class="quick-action-item"
                class:primary={action.primary}
                onclick={() => runAction(action)}
                role="menuitem"
              >
                <span><Icon size={19} /></span>
                <div>
                  <strong>{t(action.labelKey)}</strong>
                  <small>{t(action.hintKey)}</small>
                </div>
              </button>
            </div>
          {/each}
        </div>
      </section>
    {/if}

    {#if firstHint && !open}
      <span class="fab-first-hint">{t("quickActions.startHere")}</span>
    {/if}
    <span class="fab-tooltip">
      {t("quickActions.title")} <kbd>N</kbd>
    </span>

    <button
      bind:this={triggerEl}
      type="button"
      class="fab-button"
      class:first-visit={firstHint}
      aria-label={t("quickActions.title")}
      aria-expanded={open}
      onclick={() => (open = !open)}
    >
      <Plus size={26} />
    </button>
  </div>
{/if}
