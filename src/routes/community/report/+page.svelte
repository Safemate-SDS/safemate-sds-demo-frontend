<script lang="ts">
  import { resolve } from "$app/paths";
  import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    Megaphone,
    Send,
    Shield,
    ShieldCheck,
  } from "@lucide/svelte";
  import type { ChannelCode, Report, RiskLevel } from "#lib/api";
  import ConfirmCheckbox from "#lib/components/community/ConfirmCheckbox.svelte";
  import ReportCard from "#lib/components/community/ReportCard.svelte";
  import ScreenshotUploader from "#lib/components/community/ScreenshotUploader.svelte";
  import StepProgress from "#lib/components/community/StepProgress.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  const scamTypes: Report["scamType"][] = [
    "BANK_PHISHING",
    "FAKE_PRIZE",
    "JOB_SCAM",
    "INVESTMENT",
    "ROMANCE",
    "OTHER",
  ];
  const channels: ChannelCode[] = ["SMS", "Telegram", "Facebook", "Phone call", "Email", "Website"];

  let step = $state(1);
  let submitted = $state<Report | null>(null);
  let submitting = $state(false);

  let scamType = $state<Report["scamType"]>("BANK_PHISHING");
  let channel = $state<ChannelCode>("SMS");
  let date = $state("");
  let message = $state("");
  let images = $state<string[]>([]);
  let lostMoney = $state(false);
  let amount = $state("");
  let identifier = $state("");
  let description = $state("");
  let anonymous = $state(true);
  let confirmed = $state(false);
  let prefillRisk = $state<RiskLevel | undefined>(undefined);

  $effect(() => {
    const prefill = appState.reportPrefill;
    if (!prefill) return;
    if (prefill.scamType) scamType = prefill.scamType;
    if (prefill.message) {
      message = prefill.message;
      channel = prefill.message.startsWith("http") ? "Website" : "SMS";
    }
    prefillRisk = prefill.riskLevel;
    appState.reportPrefill = undefined;
  });

  const computedRisk = $derived<RiskLevel>(
    prefillRisk ?? (/(bank|otp|verify|invest|job)/i.test(message) ? "SCAM" : "WARNING"),
  );

  const draft = $derived<Report>({
    id: "preview",
    riskLevel: computedRisk,
    score: computedRisk === "SCAM" ? 91 : 58,
    scamType,
    status: "review",
    message: message || t("reportForm.previewPlaceholder"),
    channel,
    createdAt: new Date().toISOString(),
    gotToo: 0,
    helpful: 0,
    commentsCount: 0,
    author: anonymous ? "Anonymous" : "You",
    description,
    redFlags: ["URGENCY", "UNVERIFIED_SENDER"],
    screenshots: images,
    own: true,
  });

  const formattedLength = $derived(message.length.toLocaleString("en-US"));

  async function submit() {
    if (!confirmed || !message.trim() || submitting) return;
    submitting = true;
    try {
      const created = await appState.submitReport({
        scamType,
        channel,
        date: date || undefined,
        message: message.trim(),
        screenshots: images.length ? images : undefined,
        lostMoney,
        amount: lostMoney && amount ? amount : undefined,
        identifier: identifier.trim() || undefined,
        description: description.trim() || undefined,
        anonymous,
        riskLevel: computedRisk,
      });
      submitted = created;
      appState.toast(t("toast.reportSubmitted"));
    } finally {
      submitting = false;
    }
  }
</script>

{#if submitted}
  <div class="container page success-page">
    <div class="panel success-card">
      <span class="success-icon">
        <CheckCircle2 size={34} />
      </span>
      <span class="eyebrow">{t("reportForm.successEyebrow")}</span>
      <h1>{t("reportForm.successTitle")}</h1>
      <p>{t("reportForm.successBody")}</p>

      <div class="status-tracker">
        <div class="complete">
          <span>
            <Check size={14} />
          </span>
          <strong>{t("reportForm.statusSubmitted")}</strong>
        </div>
        <i></i>
        <div class="active">
          <span>2</span>
          <strong>{t("reportForm.statusUnderReview")}</strong>
        </div>
        <i></i>
        <div>
          <span>3</span>
          <strong>{t("reportForm.statusPublished")}</strong>
        </div>
      </div>

      <div class="success-actions">
        <a class="button primary" href={resolve("/community")}>{t("reportForm.viewInFeed")}</a>
        <a class="button secondary" href={resolve("/analyze")}>{t("reportForm.analyzeAnother")}</a>
      </div>
    </div>
  </div>
{:else}
  <div class="container page report-form-page">
    <a class="back-link" href={resolve("/community")}>
      <ArrowLeft size={14} /> {t("reportForm.backToCommunity")}
    </a>

    <div class="form-heading">
      <span class="eyebrow">
        <Megaphone size={15} /> {t("reportForm.eyebrow")}
      </span>
      <h1>{t("reportForm.title")}</h1>
      <p>{t("reportForm.subtitle")}</p>
    </div>

    <StepProgress {step} />

    <section class="panel report-form">
      {#if step === 1}
        <div class="form-step">
          <div class="form-section-title">
            <span>1</span>
            <div>
              <h2>{t("reportForm.step1Title")}</h2>
              <p>{t("reportForm.step1Desc")}</p>
            </div>
          </div>

          <div class="field">
            <span>{t("reportForm.scamType")}</span>
            <div class="choice-chips">
              {#each scamTypes as item (item)}
                <button
                  type="button"
                  class:active={scamType === item}
                  onclick={() => (scamType = item)}
                >
                  {t(`scamType.${item}`)}
                </button>
              {/each}
            </div>
          </div>

          <div class="form-row">
            <label class="field">
              <span>{t("reportForm.channel")}</span>
              <select bind:value={channel}>
                {#each channels as item (item)}
                  <option value={item}>{t(`channel.${item}`)}</option>
                {/each}
              </select>
            </label>
            <label class="field">
              <span>
                {t("reportForm.dateReceived")} <small>{t("reportForm.optional")}</small>
              </span>
              <input type="date" bind:value={date} />
            </label>
          </div>

          <label class="field">
            <span>{t("reportForm.messageOrUrl")}</span>
            <textarea
              bind:value={message}
              maxlength={1200}
              placeholder={t("reportForm.messagePlaceholder")}
            ></textarea>
            <small>{formattedLength} / 1,200</small>
          </label>

          <div class="field">
            <span>
              {t("reportForm.screenshots")} <small>{t("reportForm.optional")}</small>
            </span>
            <ScreenshotUploader bind:images />
          </div>
        </div>
      {:else if step === 2}
        <div class="form-step">
          <div class="form-section-title">
            <span>2</span>
            <div>
              <h2>{t("reportForm.step2Title")}</h2>
              <p>{t("reportForm.step2Desc")}</p>
            </div>
          </div>

          <div class="field">
            <span>{t("reportForm.lostMoney")}</span>
            <div class="segmented">
              <button
                type="button"
                class:active={!lostMoney}
                onclick={() => (lostMoney = false)}
              >
                {t("reportForm.no")}
              </button>
              <button
                type="button"
                class:active={lostMoney}
                onclick={() => (lostMoney = true)}
              >
                {t("reportForm.yes")}
              </button>
            </div>
          </div>

          {#if lostMoney}
            <label class="field">
              <span>
                {t("reportForm.approxAmount")} <small>{t("reportForm.optional")}</small>
              </span>
              <select bind:value={amount}>
                <option value="">{t("reportForm.selectRange")}</option>
                <option value="under25">{t("reportForm.amounts.under25")}</option>
                <option value="25to100">{t("reportForm.amounts.25to100")}</option>
                <option value="100to500">{t("reportForm.amounts.100to500")}</option>
                <option value="over500">{t("reportForm.amounts.over500")}</option>
              </select>
            </label>
            <div class="help-box">
              <Shield size={19} />
              <p>
                <strong>{t("reportForm.helpBoxTitle")}</strong>
                {t("reportForm.helpBoxBody")}
                <a href={resolve("/guide")}>{t("reportForm.getHelp")}</a>
              </p>
            </div>
          {/if}

          <label class="field">
            <span>
              {t("reportForm.scammerIdLabel")} <small>{t("reportForm.optional")}</small>
            </span>
            <input
              bind:value={identifier}
              placeholder={t("reportForm.scammerIdPlaceholder")}
            />
            <small>{t("reportForm.scammerIdHint")}</small>
          </label>

          <label class="field">
            <span>
              {t("reportForm.askedToDoLabel")} <small>{t("reportForm.optional")}</small>
            </span>
            <textarea
              bind:value={description}
              placeholder={t("reportForm.askedToDoPlaceholder")}
            ></textarea>
          </label>
        </div>
      {:else}
        <div class="form-step">
          <div class="form-section-title">
            <span>3</span>
            <div>
              <h2>{t("reportForm.step3Title")}</h2>
              <p>{t("reportForm.step3Desc")}</p>
            </div>
          </div>

          <ReportCard report={draft} previewOnly />

          <div class="privacy-banner">
            <ShieldCheck size={20} />
            <p>
              <strong>{t("reportForm.privacyCheckTitle")}</strong>
              {t("reportForm.privacyCheckBody")}
              <button type="button" onclick={() => (step = 2)}>
                {t("reportForm.reviewMasks")}
              </button>
            </p>
          </div>

          <div class="confirm-list">
            <ConfirmCheckbox bind:checked={anonymous}>
              {t("reportForm.postAnonymously")}
            </ConfirmCheckbox>
            <ConfirmCheckbox bind:checked={confirmed}>
              {t("reportForm.confirmTruth")}
            </ConfirmCheckbox>
          </div>
        </div>
      {/if}

      <div class="form-footer">
        {#if step > 1}
          <button type="button" class="button secondary" onclick={() => (step -= 1)}>
            <ArrowLeft size={16} /> {t("reportForm.back")}
          </button>
        {:else}
          <span></span>
        {/if}

        {#if step < 3}
          <button
            type="button"
            class="button primary"
            disabled={step === 1 && !message.trim()}
            onclick={() => (step += 1)}
          >
            {t("reportForm.continue")} <ArrowRight size={16} />
          </button>
        {:else}
          <button
            type="button"
            class="button primary"
            disabled={!confirmed || !message.trim() || submitting}
            onclick={submit}
          >
            <Send size={16} /> {t("reportForm.submit")}
          </button>
        {/if}
      </div>
    </section>
  </div>
{/if}
