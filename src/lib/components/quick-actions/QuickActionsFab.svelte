<script lang="ts">
  import { browser } from "$app/env";
  import { page } from "$app/state";
  import { stripBase } from "#lib/paths.ts";
  import {
    Image,
    Link2,
    Megaphone,
    MessageSquareText,
    Plus,
    X,
    type LucideIcon,
  } from "@lucide/svelte";
  import { onMount } from "svelte";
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

  interface FabPosition {
    x: number;
    y: number;
  }

  const FAB_SIZE = 56;
  const EDGE_MARGIN = 16;
  const DRAG_THRESHOLD = 5;
  const FAB_POS_KEY = "safemate-fab-pos";

  const standardActions: QuickAction[] = [
    {
      id: "message",
      labelKey: "quickActions.checkMessage",
      hintKey: "quickActions.checkMessageHint",
      Icon: MessageSquareText,
    },
    {
      id: "screenshot",
      labelKey: "quickActions.uploadScreenshot",
      hintKey: "quickActions.uploadScreenshotHint",
      Icon: Image,
    },
    {
      id: "url",
      labelKey: "quickActions.checkLink",
      hintKey: "quickActions.checkLinkHint",
      Icon: Link2,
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
  let hasInteracted = $state(false);
  let isDesktop = $state(true);
  let isDragging = $state(false);
  let dragPos = $state<FabPosition | null>(null);
  let viewportWidth = $state(1280);
  let viewportHeight = $state(800);

  let triggerEl = $state<HTMLButtonElement | null>(null);
  let desktopMenuEl = $state<HTMLElement | null>(null);
  let mobileSheetEl = $state<HTMLElement | null>(null);
  let lastScroll = 0;
  let suppressNextClick = false;

  const pathname = $derived(stripBase(page.url.pathname));
  const formOpen = $derived(pathname === "/community/report");
  const overlayOpen = $derived(pathname.startsWith("/analysis/") || pathname.startsWith("/result/"));
  const hidden = $derived(formOpen || overlayOpen || keyboardOpen || scrollHidden);
  const idleAnimated = $derived(!hasInteracted && !open && !isDragging && !hidden);

  const openDown = $derived(isDesktop && dragPos !== null && dragPos.y < viewportHeight / 2);
  const openRight = $derived(isDesktop && dragPos !== null && dragPos.x < viewportWidth / 2);
  const rootStyle = $derived(
    isDesktop && dragPos !== null
      ? `left: ${dragPos.x}px; top: ${dragPos.y}px; right: auto; bottom: auto; width: ${FAB_SIZE}px; height: ${FAB_SIZE}px;`
      : undefined,
  );

  const actions = $derived.by(() => {
    let order: QuickAction[] = standardActions.map((a) => ({ ...a }));
    const prioritize = (id: ActionId) => {
      const selected = order.find((a) => a.id === id);
      if (!selected) return;
      order = [{ ...selected, primary: true }, ...order.filter((a) => a.id !== id)];
    };

    if (pathname === "/") {
      prioritize(appState.activeAnalyzeTab === "screenshot" ? "message" : "screenshot");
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

  function clampPos(x: number, y: number): FabPosition {
    const maxX = Math.max(EDGE_MARGIN, window.innerWidth - FAB_SIZE - EDGE_MARGIN);
    const maxY = Math.max(EDGE_MARGIN, window.innerHeight - FAB_SIZE - EDGE_MARGIN);
    return {
      x: Math.min(Math.max(EDGE_MARGIN, Math.round(x)), maxX),
      y: Math.min(Math.max(EDGE_MARGIN, Math.round(y)), maxY),
    };
  }

  function saveDragPos(pos: FabPosition | null) {
    if (!browser || !pos) return;
    try {
      sessionStorage.setItem(FAB_POS_KEY, JSON.stringify(pos));
    } catch {
      // Ignore storage errors.
    }
  }

  onMount(() => {
    const syncViewport = () => {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      isDesktop = window.innerWidth > 760;
      if (isDesktop && dragPos) {
        const clamped = clampPos(dragPos.x, dragPos.y);
        if (clamped.x !== dragPos.x || clamped.y !== dragPos.y) {
          dragPos = clamped;
        }
      }
    };

    try {
      const saved = sessionStorage.getItem(FAB_POS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { x?: unknown; y?: unknown };
        if (typeof parsed.x === "number" && typeof parsed.y === "number") {
          dragPos = clampPos(parsed.x, parsed.y);
        }
      }
    } catch {
      // Ignore storage errors.
    }
    syncViewport();

    let hintTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!sessionStorage.getItem("safemate-fab-seen")) {
        sessionStorage.setItem("safemate-fab-seen", "true");
        firstHint = true;
        hintTimer = setTimeout(() => {
          firstHint = false;
        }, 5000);
      }
    } catch {
      // Ignore storage errors.
    }

    const viewport = window.visualViewport;
    const checkKeyboard = () => {
      if (!viewport) return;
      keyboardOpen = window.innerHeight - viewport.height > 150;
    };

    const onScroll = () => {
      if (window.innerWidth > 760 || open) {
        scrollHidden = false;
        return;
      }
      const next = window.scrollY;
      scrollHidden = next > lastScroll && next > 90;
      lastScroll = next;
    };

    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target && (/INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable);
      if (event.key.toLowerCase() === "n" && !isTyping && window.innerWidth > 760 && !hidden) {
        event.preventDefault();
        hasInteracted = true;
        open = true;
      }
      if (event.key === "Escape" && open) {
        event.preventDefault();
        close(true);
      }
    };

    window.addEventListener("resize", syncViewport);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    viewport?.addEventListener("resize", checkKeyboard);

    return () => {
      if (hintTimer) clearTimeout(hintTimer);
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      viewport?.removeEventListener("resize", checkKeyboard);
    };
  });

  // Close menu on route change
  $effect(() => {
    pathname;
    open = false;
  });

  // Focus first menu item when opened
  $effect(() => {
    if (!open || !browser) return;
    const timer = setTimeout(() => {
      const container = window.innerWidth <= 760 ? mobileSheetEl : desktopMenuEl;
      const firstAction = container?.querySelector<HTMLButtonElement>(".quick-action-item");
      firstAction?.focus();
    }, 20);
    return () => clearTimeout(timer);
  });

  function handlePointerDown(event: PointerEvent) {
    if (!browser || !isDesktop || window.innerWidth <= 760) return;
    if (event.button !== 0 || !triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const base = dragPos ?? clampPos(rect.left, rect.top);
    const startClientX = event.clientX;
    const startClientY = event.clientY;
    let moved = false;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;
      if (!moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        moved = true;
        isDragging = true;
        hasInteracted = true;
        if (open) open = false;
      }
      if (moved) {
        dragPos = clampPos(base.x + dx, base.y + dy);
      }
    };

    const onPointerEnd = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      if (moved) {
        suppressNextClick = true;
        isDragging = false;
        saveDragPos(dragPos);
        setTimeout(() => {
          suppressNextClick = false;
        }, 0);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
  }

  function handleTriggerClick(event: MouseEvent) {
    if (suppressNextClick) {
      event.preventDefault();
      suppressNextClick = false;
      return;
    }
    hasInteracted = true;
    open = !open;
  }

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

  <div
    class="fab-root"
    class:hidden
    class:open
    class:dragging={isDragging}
    class:custom-pos={isDesktop && dragPos !== null}
    class:open-down={openDown}
    class:open-right={openRight}
    style={rootStyle}
  >
    {#if open}
      <section
        bind:this={desktopMenuEl}
        class="quick-action-menu panel"
        role="menu"
        tabindex="-1"
        onkeydown={trapKeys}
        transition:fly={{ y: openDown ? -10 : 10, duration: 170 }}
      >
        <div class="quick-context">{t("quickActions.title")}</div>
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
        bind:this={mobileSheetEl}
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
      class:idle-animated={idleAnimated}
      aria-label={t("quickActions.title")}
      aria-expanded={open}
      onpointerdown={handlePointerDown}
      onclick={handleTriggerClick}
    >
      <Plus size={26} />
    </button>
  </div>
{/if}
