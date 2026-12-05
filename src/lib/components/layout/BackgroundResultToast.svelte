<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { CheckCircle2, X } from "@lucide/svelte";
  import { fly } from "svelte/transition";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { stripBase } from "#lib/paths.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  const visible = $derived(
    Boolean(appState.backgroundBanner) && !stripBase(page.url.pathname).startsWith("/analysis/"),
  );

  function viewResult() {
    if (!appState.backgroundBanner) return;
    const id = appState.backgroundBanner.analysisId;
    appState.setOverlayReturnPath(stripBase(page.url.pathname));
    appState.dismissBanner();
    void goto(resolve("/analysis/[id]", { id }));
  }
</script>

{#if visible && appState.backgroundBanner}
  <div
    class="background-result-toast"
    role="status"
    aria-live="polite"
    transition:fly={{ y: 14, duration: 200 }}
  >
    <CheckCircle2 size={18} />
    <strong>{t(appState.backgroundBanner.messageKey)}</strong>
    <button type="button" onclick={viewResult}>
      {t(appState.backgroundBanner.actionKey)}
    </button>
    <button type="button" aria-label={t("overlay.closeAria")} onclick={() => appState.dismissBanner()}>
      <X size={15} />
    </button>
  </div>
{/if}
