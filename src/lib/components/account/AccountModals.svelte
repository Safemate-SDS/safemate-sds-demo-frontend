<script lang="ts">
  import { browser } from "$app/env";
  import {
    Bot,
    Calendar,
    Check,
    Copy,
    Crown,
    Download,
    ExternalLink,
    Lock,
    LogOut,
    Mail,
    Pencil,
    Send,
    ShieldCheck,
    Smartphone,
    UserPlus,
    UserRound,
    X,
  } from "@lucide/svelte";
  import type { InputKind } from "#lib/api";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";
  import { authStore } from "#lib/state/auth.svelte.ts";

  const kinds: InputKind[] = ["message", "screenshot", "url"];

  let nameInput = $state("");
  let emailInput = $state("");
  let passwordInput = $state("");
  let formError = $state("");
  let editingName = $state(false);
  let profileNameInput = $state("");
  let profileNameError = $state("");
  let dialogEl = $state<HTMLDivElement | null>(null);
  let lastFocused: HTMLElement | null = null;

  const modalOpen = $derived(authStore.activeModal !== null);

  function kindLabel(kind: InputKind): string {
    if (kind === "url") return t("quota.urlShort");
    if (kind === "screenshot") return t("quota.screenshotShort");
    return t("quota.messageShort");
  }

  $effect(() => {
    if (!browser) return;
    if (modalOpen) {
      lastFocused = document.activeElement as HTMLElement | null;
      formError = "";
      editingName = false;
      profileNameError = "";
      setTimeout(() => {
        const firstFocusable = dialogEl?.querySelector<HTMLElement>(
          "input:not(:disabled), button:not(:disabled), a[href]",
        );
        firstFocusable?.focus();
      }, 20);
    } else if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  });

  $effect(() => {
    if (!browser || !modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        authStore.closeModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function submitAuth(event: SubmitEvent) {
    event.preventDefault();
    const email = emailInput.trim();
    if (!email || !email.includes("@")) {
      formError = t("auth.validationError");
      return;
    }
    if (authStore.authMode === "register") {
      authStore.register({ name: nameInput, email });
      appState.toast(t("toast.accountRegistered"));
    } else {
      authStore.login({ email });
      appState.toast(t("toast.signedIn"));
    }
    nameInput = "";
    emailInput = "";
    passwordInput = "";
    formError = "";
  }

  async function copyTelegramHandle() {
    try {
      await navigator.clipboard.writeText("@SafeMateScamDetectionBot");
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
    appState.toast(t("toast.telegramCopied"));
  }

  function formatMemberSince(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat(i18n.language === "km" ? "km-KH" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  }

  function startEditName() {
    if (!authStore.user) return;
    profileNameInput = authStore.user.name;
    profileNameError = "";
    editingName = true;
  }

  function cancelEditName() {
    editingName = false;
    profileNameError = "";
  }

  function saveProfileName(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = profileNameInput.trim();
    if (!trimmed) {
      profileNameError = t("profile.nameEmptyError");
      return;
    }
    authStore.updateProfile({ name: trimmed });
    editingName = false;
    profileNameError = "";
    appState.toast(t("toast.profileUpdated"));
  }
</script>

{#if authStore.activeModal}
  <div
    class="modal-backdrop"
    role="presentation"
    onclick={(event) => {
      if (event.target === event.currentTarget) authStore.closeModal();
    }}
  >
    <div
      bind:this={dialogEl}
      class="account-dialog panel"
      class:wide={authStore.activeModal === "plans" || authStore.activeModal === "download"}
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <button
        type="button"
        class="modal-close-btn"
        onclick={() => authStore.closeModal()}
        aria-label={t("auth.closeAria")}
      >
        <X size={18} />
      </button>

      {#if authStore.activeModal === "auth"}
        <div class="modal-head">
          <span class="modal-icon-badge">
            <UserPlus size={22} />
          </span>
          <h2 id="account-modal-title">
            {authStore.authMode === "register" ? t("auth.registerTitle") : t("auth.loginTitle")}
          </h2>
          <p>
            {authStore.authMode === "register"
              ? t("auth.registerSubtitle")
              : t("auth.loginSubtitle")}
          </p>
        </div>

        {#if authStore.limitReachedKind}
          <div class="limit-callout" role="status">
            <Lock size={16} />
            <span>
              {t("auth.limitReasonBanner", { type: kindLabel(authStore.limitReachedKind) })}
            </span>
          </div>
        {/if}

        <div class="auth-mode-switch" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={authStore.authMode === "register"}
            class:active={authStore.authMode === "register"}
            onclick={() => {
              authStore.authMode = "register";
              formError = "";
            }}
          >
            {t("auth.registerTab")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authStore.authMode === "login"}
            class:active={authStore.authMode === "login"}
            onclick={() => {
              authStore.authMode = "login";
              formError = "";
            }}
          >
            {t("auth.loginTab")}
          </button>
        </div>

        <form class="auth-form" onsubmit={submitAuth}>
          {#if authStore.authMode === "register"}
            <label>
              <span>{t("auth.nameLabel")}</span>
              <input
                type="text"
                bind:value={nameInput}
                placeholder={t("auth.namePlaceholder")}
                autocomplete="name"
              />
            </label>
          {/if}

          <label>
            <span>{t("auth.emailLabel")}</span>
            <input
              type="email"
              bind:value={emailInput}
              placeholder={t("auth.emailPlaceholder")}
              autocomplete="email"
              required
            />
          </label>

          <label>
            <span>{t("auth.passwordLabel")}</span>
            <input
              type="password"
              bind:value={passwordInput}
              placeholder={t("auth.passwordPlaceholder")}
              autocomplete={authStore.authMode === "register" ? "new-password" : "current-password"}
            />
          </label>

          {#if formError}
            <p class="form-error-note">{formError}</p>
          {/if}

          <div class="perk-box">
            <ShieldCheck size={17} />
            <div>
              <strong>{t("auth.normalPerkTitle")}</strong>
              <span>{t("auth.normalPerkDesc")}</span>
            </div>
          </div>

          <button type="submit" class="button primary modal-submit-btn">
            {authStore.authMode === "register" ? t("auth.createAccount") : t("auth.signInSubmit")}
          </button>
        </form>
      {:else if authStore.activeModal === "plans"}
        <div class="modal-head">
          <span class="modal-icon-badge">
            <Crown size={22} />
          </span>
          <h2 id="account-modal-title">{t("plans.title")}</h2>
          <p>{t("plans.subtitle")}</p>
        </div>

        {#if authStore.limitReachedKind}
          <div class="limit-callout" role="status">
            <Lock size={16} />
            <span>
              {t("plans.dailyLimitBanner", { type: kindLabel(authStore.limitReachedKind) })}
            </span>
          </div>
        {/if}

        <div class="quota-overview-box">
          <span class="quota-overview-label">
            {authStore.isRegistered ? t("plans.usageSummaryDaily") : t("plans.usageSummaryGuest")}
          </span>
          <div class="quota-overview-grid">
            {#each kinds as kind (kind)}
              <div class="quota-stat-pill">
                <span>{kindLabel(kind)}</span>
                <strong>{authStore.getRemaining(kind)} / {authStore.getLimit(kind)}</strong>
              </div>
            {/each}
          </div>
        </div>

        <div class="plans-grid">
          <article class="plan-card active-plan">
            <div class="plan-card-head">
              <strong>{t("plans.normal.name")}</strong>
              <span class="plan-pill active">
                {authStore.isRegistered ? t("plans.activeBadge") : t("plans.freeLabel")}
              </span>
            </div>
            <p>{t("plans.normal.desc")}</p>
            <ul>
              <li><Check size={14} /> {t("plans.normal.f1")}</li>
              <li><Check size={14} /> {t("plans.normal.f2")}</li>
              <li><Check size={14} /> {t("plans.normal.f3")}</li>
              <li><Check size={14} /> {t("plans.normal.f4")}</li>
            </ul>
            {#if !authStore.isRegistered}
              <button
                type="button"
                class="button primary"
                onclick={() => authStore.openAuthModal("register", authStore.limitReachedKind)}
              >
                {t("plans.registerCta")}
              </button>
            {:else}
              <button type="button" class="button secondary" disabled>
                {t("plans.activeBadge")}
              </button>
            {/if}
          </article>

          <article class="plan-card upcoming-plan">
            <div class="plan-card-head">
              <strong>{t("plans.plus.name")}</strong>
              <span class="plan-pill soon">{t("plans.comingSoonBadge")}</span>
            </div>
            <p>{t("plans.plus.desc")}</p>
            <button type="button" class="button secondary" disabled>
              {t("plans.comingSoonAction")}
            </button>
          </article>

          <article class="plan-card upcoming-plan">
            <div class="plan-card-head">
              <strong>{t("plans.pro.name")}</strong>
              <span class="plan-pill soon">{t("plans.comingSoonBadge")}</span>
            </div>
            <p>{t("plans.pro.desc")}</p>
            <button type="button" class="button secondary" disabled>
              {t("plans.comingSoonAction")}
            </button>
          </article>
        </div>
      {:else if authStore.activeModal === "telegram"}
        <div class="modal-head">
          <span class="modal-icon-badge">
            <Bot size={22} />
          </span>
          <h2 id="account-modal-title">{t("channels.telegram.title")}</h2>
          <p>{t("channels.telegram.subtitle")}</p>
        </div>

        <div class="channel-box">
          <div class="bot-handle-row">
            <span>{t("channels.telegram.handleLabel")}</span>
            <strong>@SafeMateScamDetectionBot</strong>
          </div>
          <ul class="channel-feature-list">
            <li><Check size={15} /> {t("channels.telegram.f1")}</li>
            <li><Check size={15} /> {t("channels.telegram.f2")}</li>
            <li><Check size={15} /> {t("channels.telegram.f3")}</li>
          </ul>
          <div class="channel-actions">
            <button type="button" class="button secondary" onclick={copyTelegramHandle}>
              <Copy size={15} /> {t("channels.telegram.copyHandle")}
            </button>
            <a
              href="https://t.me/SafeMateScamDetectionBot"
              target="_blank"
              rel="noopener noreferrer"
              class="button primary"
            >
              <Send size={15} /> {t("channels.telegram.openBot")} <ExternalLink size={14} />
            </a>
          </div>
        </div>
      {:else if authStore.activeModal === "download"}
        <div class="modal-head">
          <span class="modal-icon-badge">
            <Smartphone size={22} />
          </span>
          <h2 id="account-modal-title">{t("channels.download.title")}</h2>
          <p>{t("channels.download.subtitle")}</p>
        </div>

        <div class="download-platforms-grid">
          <article class="platform-card">
            <div class="plan-card-head">
              <strong>{t("channels.download.androidTitle")}</strong>
              <span class="plan-pill soon">{t("channels.download.comingSoonBadge")}</span>
            </div>
            <p>{t("channels.download.androidDesc")}</p>
            <button
              type="button"
              class="button primary"
              onclick={() => appState.toast(t("toast.appComingSoon"))}
            >
              <Download size={15} /> {t("channels.download.androidBtn")}
            </button>
          </article>

          <article class="platform-card">
            <div class="plan-card-head">
              <strong>{t("channels.download.iosTitle")}</strong>
              <span class="plan-pill soon">{t("channels.download.comingSoonBadge")}</span>
            </div>
            <p>{t("channels.download.iosDesc")}</p>
            <button
              type="button"
              class="button secondary"
              onclick={() => appState.toast(t("toast.appComingSoon"))}
            >
              <Download size={15} /> {t("channels.download.iosBtn")}
            </button>
          </article>
        </div>
      {:else if authStore.activeModal === "profile" && authStore.user}
        <div class="modal-head profile-modal-head">
          <span class="profile-avatar-lg" aria-hidden="true">
            {authStore.user.name.slice(0, 1).toUpperCase()}
          </span>
          <h2 id="account-modal-title">{authStore.user.name}</h2>
          <p>{authStore.user.email}</p>
          <span class="plan-pill normal">{t("nav.normalPlan")}</span>
        </div>

        <div class="profile-details-card">
          <div class="profile-detail-row">
            <div class="profile-detail-label">
              <UserRound size={15} />
              <span>{t("profile.nameLabel")}</span>
            </div>
            {#if editingName}
              <form class="profile-edit-form" onsubmit={saveProfileName}>
                <input
                  type="text"
                  bind:value={profileNameInput}
                  placeholder={t("auth.namePlaceholder")}
                  aria-label={t("profile.nameLabel")}
                />
                <div class="profile-edit-actions">
                  <button type="submit" class="button primary profile-mini-btn">
                    <Check size={14} /> {t("profile.saveName")}
                  </button>
                  <button
                    type="button"
                    class="button secondary profile-mini-btn"
                    onclick={cancelEditName}
                  >
                    {t("profile.cancelEdit")}
                  </button>
                </div>
                {#if profileNameError}
                  <p class="form-error-note">{profileNameError}</p>
                {/if}
              </form>
            {:else}
              <div class="profile-detail-value">
                <strong>{authStore.user.name}</strong>
                <button type="button" class="profile-inline-edit-btn" onclick={startEditName}>
                  <Pencil size={13} /> {t("profile.editName")}
                </button>
              </div>
            {/if}
          </div>

          <div class="profile-detail-row">
            <div class="profile-detail-label">
              <Mail size={15} />
              <span>{t("profile.emailLabel")}</span>
            </div>
            <div class="profile-detail-value">
              <strong>{authStore.user.email}</strong>
            </div>
          </div>

          <div class="profile-detail-row">
            <div class="profile-detail-label">
              <Crown size={15} />
              <span>{t("profile.planLabel")}</span>
            </div>
            <div class="profile-detail-value">
              <strong>{t("plans.normal.name")}</strong>
              <span class="plan-pill active">{t("plans.activeBadge")}</span>
            </div>
          </div>

          <div class="profile-detail-row">
            <div class="profile-detail-label">
              <ShieldCheck size={15} />
              <span>{t("profile.accountStatusLabel")}</span>
            </div>
            <div class="profile-detail-value">
              <strong>{t("profile.activeStatus")}</strong>
            </div>
          </div>

          <div class="profile-detail-row">
            <div class="profile-detail-label">
              <Calendar size={15} />
              <span>{t("profile.memberSinceLabel")}</span>
            </div>
            <div class="profile-detail-value">
              <strong>{formatMemberSince(authStore.user.createdAt)}</strong>
            </div>
          </div>
        </div>

        <div class="quota-overview-box">
          <span class="quota-overview-label">{t("profile.quotaTitle")}</span>
          <div class="quota-overview-grid">
            {#each kinds as kind (kind)}
              <div class="quota-stat-pill">
                <span>{kindLabel(kind)}</span>
                <strong>{authStore.getRemaining(kind)} / {authStore.getLimit(kind)}</strong>
              </div>
            {/each}
          </div>
        </div>

        <div class="profile-modal-actions">
          <button
            type="button"
            class="button secondary"
            onclick={() => authStore.openPlansModal()}
          >
            <Crown size={15} /> {t("profile.viewPlans")}
          </button>
          <button
            type="button"
            class="button secondary profile-signout-btn"
            onclick={() => {
              authStore.logout();
              authStore.closeModal();
              appState.toast(t("toast.signedOut"));
            }}
          >
            <LogOut size={15} /> {t("profile.signOut")}
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}
