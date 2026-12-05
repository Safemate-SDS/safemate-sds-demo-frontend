<script lang="ts">
  import { browser } from "$app/env";
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import {
    ArrowRight,
    BriefcaseBusiness,
    CheckCircle2,
    FileSearch,
    Image,
    Info,
    Landmark,
    Link2,
    MessageSquareText,
    ShieldAlert,
    Sparkles,
    Trash2,
    UploadCloud,
  } from "@lucide/svelte";
  import type { InputKind } from "#lib/api";
  import QuotaBar from "#lib/components/account/QuotaBar.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";
  import { introStore } from "#lib/state/intro.svelte.ts";

  const dangerousMessage =
    "URGENT: Your bank account has been suspended. Verify now at http://abc-bank-secure.xyz or it will be closed in 24h.";

  const examples = [
    { key: "analyze.examples.bankPhishing", text: dangerousMessage },
    {
      key: "analyze.examples.fakePrize",
      text: "Congratulations! You are a winner. Click here to claim your free prize.",
    },
    {
      key: "analyze.examples.jobScam",
      text: "Earn $5,000 weekly from home. Limited offer — message us to start.",
    },
    {
      key: "analyze.examples.safeMessage",
      text: "Hi! Dinner is at 7 tonight. See you at the usual place.",
    },
    {
      key: "analyze.examples.kmBank",
      text: "ធនាគារ៖ គណនីរបស់អ្នកត្រូវបានផ្អាក។ សូមចុចតំណ និងបញ្ចូល OTP ឥឡូវនេះ។",
    },
    {
      key: "analyze.examples.kmPrize",
      text: "អបអរសាទរ! អ្នកបានឈ្នះរង្វាន់ទូរសព្ទថ្មី។ សូមបង់ថ្លៃដឹកជញ្ជូន។",
    },
    {
      key: "analyze.examples.kmJob",
      text: "ការងារក្រៅម៉ោង រកបាន $100 ក្នុងមួយថ្ងៃ។ ទាក់ទងតាម Telegram ឥឡូវនេះ។",
    },
  ] as const;

  let tab = $state<InputKind>("message");
  let value = $state("");
  let preview = $state("");
  let selectedFile = $state<File | undefined>(undefined);
  let highlightUpload = $state(false);
  let submitting = $state(false);

  let textareaEl = $state<HTMLTextAreaElement | null>(null);
  let urlInputEl = $state<HTMLInputElement | null>(null);
  let fileInputEl = $state<HTMLInputElement | null>(null);
  let lastQuickNonce = "";

  const formattedLength = $derived(value.length.toLocaleString("en-US"));
  const introReady = $derived(introStore.checked && introStore.seen);

  onMount(() => {
    if (!introStore.checkSeen()) {
      void goto("/welcome", { replace: true });
    }
  });

  $effect(() => {
    appState.activeAnalyzeTab = tab;
  });

  $effect(() => {
    const currentPreview = preview;
    return () => {
      if (currentPreview && currentPreview.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
      }
    };
  });

  // Handle quick actions from FAB
  $effect(() => {
    const draft = appState.analyzeQuickDraft;
    if (!draft || draft.nonce === lastQuickNonce) return;
    lastQuickNonce = draft.nonce;
    tab = draft.tab;
    value = draft.value ?? "";
    preview = "";
    selectedFile = undefined;

    if (draft.tab === "screenshot" && draft.focusInput) {
      highlightUpload = true;
      setTimeout(() => {
        highlightUpload = false;
      }, 1400);
    }

    if (draft.focusInput && browser) {
      setTimeout(() => {
        if (draft.tab === "message") textareaEl?.focus();
        else if (draft.tab === "url") urlInputEl?.focus();
        else fileInputEl?.focus();
      }, 80);
    }

    if (draft.autoAnalyze && draft.value) {
      void analyze(draft.value, draft.tab);
    }
  });

  function reset(nextTab: InputKind = tab) {
    tab = nextTab;
    value = "";
    preview = "";
    selectedFile = undefined;
  }

  function fileSelected(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    selectedFile = file;
    value = file.name;
    preview = URL.createObjectURL(file);
  }

  async function analyze(valueOverride?: string, tabOverride?: InputKind) {
    const activeValue = (valueOverride ?? value).trim();
    const activeTab = tabOverride ?? tab;
    if (!activeValue || submitting) return;
    submitting = true;
    try {
      await appState.startAnalysis(
        {
          kind: activeTab,
          content: activeValue,
          file: activeTab === "screenshot" ? selectedFile : undefined,
          imageUrl: activeTab === "screenshot" && preview ? preview : undefined,
        },
        "/",
      );
    } finally {
      submitting = false;
    }
  }
</script>

{#if !introReady}
  <div class="welcome-splash" aria-busy="true"></div>
{:else}
<div class="hero-wrap">
  <section class="hero container">
    <div class="eyebrow">
      <Sparkles size={15} /> {t("analyze.eyebrow")}
    </div>
    <h1>{t("analyze.title")}</h1>
    <p>{t("analyze.subtitle")}</p>
  </section>

  <section class="container">
    <div class="input-card panel">
      <div class="tabs" role="tablist" aria-label={t("analyze.tabsAria")}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "message"}
          class:active={tab === "message"}
          onclick={() => reset("message")}
        >
          <MessageSquareText size={18} /> {t("analyze.tabs.message")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "url"}
          class:active={tab === "url"}
          onclick={() => reset("url")}
        >
          <Link2 size={18} /> {t("analyze.tabs.url")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "screenshot"}
          class:active={tab === "screenshot"}
          onclick={() => reset("screenshot")}
        >
          <Image size={18} /> {t("analyze.tabs.screenshot")}
        </button>
      </div>

      <div class="input-body">
        {#if tab === "message"}
          <div class="textarea-wrap">
            <textarea
              bind:this={textareaEl}
              bind:value
              maxlength={1200}
              placeholder={t("analyze.messagePlaceholder")}
              aria-label={t("analyze.messageAria")}
            ></textarea>
            <span>{formattedLength} / 1,200</span>
          </div>
          <div class="examples">
            <span>{t("analyze.tryExample")}</span>
            <div>
              {#each examples as example (example.key)}
                <button type="button" class="chip" onclick={() => (value = example.text)}>
                  {t(example.key)}
                </button>
              {/each}
            </div>
          </div>
        {:else if tab === "url"}
          <label class="url-input">
            <Link2 size={20} />
            <input
              bind:this={urlInputEl}
              bind:value
              placeholder={t("analyze.urlPlaceholder")}
              aria-label={t("analyze.urlAria")}
            />
          </label>
        {:else}
          <label
            class="upload-zone"
            class:has-image={Boolean(preview)}
            class:quick-highlight={highlightUpload}
            ondragover={(event) => event.preventDefault()}
            ondrop={(event) => {
              event.preventDefault();
              fileSelected(event.dataTransfer?.files[0]);
            }}
          >
            <input
              bind:this={fileInputEl}
              type="file"
              accept="image/*"
              onchange={(event) => fileSelected(event.currentTarget.files?.[0])}
            />
            {#if preview}
              <img src={preview} alt={t("analyze.uploadedAlt")} />
              <div>
                <CheckCircle2 size={22} />
                <strong>{value}</strong>
                <span>{t("analyze.replaceHint")}</span>
              </div>
            {:else}
              <span class="upload-icon">
                <UploadCloud size={25} />
              </span>
              <strong>
                {t("analyze.dropTitle")} <u>{t("analyze.browse")}</u>
              </strong>
              <span>{t("analyze.fileMeta")}</span>
            {/if}
            <small>
              <FileSearch size={15} /> {t("analyze.ocrHint")}
            </small>
          </label>
        {/if}

        <QuotaBar activeTab={tab} />

        <div class="input-actions">
          <button
            type="button"
            class="button secondary"
            onclick={() => reset()}
            disabled={!value}
          >
            <Trash2 size={17} /> {t("analyze.clear")}
          </button>
          <button
            type="button"
            class="button primary"
            onclick={() => analyze()}
            disabled={!value.trim() || submitting}
          >
            {t("analyze.submit")} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>

    <div class="language-beta-note">
      <Info size={15} />
      <span>{t("analyze.khmerBetaNote")}</span>
    </div>
  </section>

  <section class="trust-grid container">
    <article class="trust-card">
      <Landmark size={21} />
      <div>
        <strong>{t("analyze.trust.financeTitle")}</strong>
        <span>{t("analyze.trust.financeDesc")}</span>
      </div>
    </article>
    <article class="trust-card">
      <Link2 size={21} />
      <div>
        <strong>{t("analyze.trust.phishingTitle")}</strong>
        <span>{t("analyze.trust.phishingDesc")}</span>
      </div>
    </article>
    <article class="trust-card">
      <BriefcaseBusiness size={21} />
      <div>
        <strong>{t("analyze.trust.jobsTitle")}</strong>
        <span>{t("analyze.trust.jobsDesc")}</span>
      </div>
    </article>
  </section>

  <p class="disclaimer container">
    <ShieldAlert size={15} /> {t("analyze.disclaimer")}
  </p>
</div>
{/if}
