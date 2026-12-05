<script lang="ts">
  import { AlertTriangle, Bell } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    reducedMotion = false,
    tabHidden = false,
  }: {
    reducedMotion?: boolean;
    tabHidden?: boolean;
  } = $props();

  let badgeCount = $state(1);

  const displayedCount = $derived(reducedMotion ? 3 : badgeCount);

  onMount(() => {
    if (reducedMotion) {
      badgeCount = 3;
      return;
    }

    let elapsed = 0;
    const tick = setInterval(() => {
      if (tabHidden) return;
      elapsed += 150;
      if (elapsed >= 1150) {
        badgeCount = 3;
        clearInterval(tick);
      } else if (elapsed >= 550) {
        badgeCount = 2;
      }
    }, 150);

    return () => clearInterval(tick);
  });
</script>

<div class="welcome-scene welcome-scene-1" class:reduced={reducedMotion} aria-hidden="true">
  <div class="welcome-phone">
    <div class="welcome-phone-top">
      <span class="welcome-phone-notch"></span>
      <span class="welcome-phone-badge" class:bumping={displayedCount > 1}>
        <Bell size={12} />
        <span>{displayedCount}</span>
      </span>
    </div>

    <div class="welcome-sms-stack">
      <article class="welcome-sms-bubble first">
        <div class="welcome-sms-meta">
          <AlertTriangle size={12} />
          <span>{t("welcome.step1.senderBank")}</span>
        </div>
        <p>
          {t("welcome.step1.smsLead")}<span class="welcome-sms-link"
            >{t("welcome.step1.smsLink")}<span class="welcome-sms-link-bar"></span></span
          >
        </p>
      </article>

      <article class="welcome-sms-bubble second">
        <div class="welcome-sms-meta">
          <span>{t("welcome.step1.senderPrize")}</span>
        </div>
        <p>{t("welcome.step1.prizeText")}</p>
      </article>
    </div>
  </div>
</div>
