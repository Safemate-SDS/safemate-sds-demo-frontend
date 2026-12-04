<script lang="ts">
  import { Crown, Lock, UserPlus } from "@lucide/svelte";
  import type { InputKind } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { authStore } from "#lib/state/auth.svelte.ts";

  let { activeTab }: { activeTab: InputKind } = $props();

  const kinds: InputKind[] = ["message", "url", "screenshot"];

  const activeRemaining = $derived(authStore.getRemaining(activeTab));
  const activeLimit = $derived(authStore.getLimit(activeTab));
  const exhausted = $derived(activeRemaining <= 0);

  function shortLabel(kind: InputKind): string {
    if (kind === "url") return t("quota.urlShort");
    if (kind === "screenshot") return t("quota.screenshotShort");
    return t("quota.messageShort");
  }
</script>

<div class="quota-bar" class:exhausted>
  <div class="quota-bar-left">
    <div class="quota-plan-status">
      <span class="quota-tier-badge" class:normal={authStore.isRegistered}>
        {authStore.isRegistered ? t("quota.normalTag") : t("quota.guestTag")}
      </span>
      <span class="quota-active-count">
        {t(authStore.isRegistered ? "quota.remainingDaily" : "quota.remainingSingle", {
          remaining: activeRemaining,
          limit: activeLimit,
        })}
      </span>
    </div>

    <div class="quota-chips">
      {#each kinds as kind (kind)}
        {@const remaining = authStore.getRemaining(kind)}
        {@const limit = authStore.getLimit(kind)}
        <span
          class="quota-chip"
          class:current={activeTab === kind}
          class:empty={remaining <= 0}
        >
          <span>{shortLabel(kind)}</span>
          <strong>{remaining}/{limit}</strong>
        </span>
      {/each}
    </div>
  </div>

  <div class="quota-bar-right">
    {#if exhausted}
      <span class="quota-warning">
        <Lock size={13} />
        {authStore.isRegistered ? t("quota.dailyExhausted") : t("quota.guestExhausted")}
      </span>
    {/if}

    {#if !authStore.isRegistered}
      <button
        type="button"
        class="quota-action-btn primary"
        onclick={() => authStore.openAuthModal("register", exhausted ? activeTab : null)}
      >
        <UserPlus size={13} /> {t("quota.registerUnlock")}
      </button>
    {/if}

    <button
      type="button"
      class="quota-action-btn"
      onclick={() => authStore.openPlansModal(exhausted ? activeTab : null)}
    >
      <Crown size={13} /> {t("quota.viewPlans")}
    </button>
  </div>
</div>
