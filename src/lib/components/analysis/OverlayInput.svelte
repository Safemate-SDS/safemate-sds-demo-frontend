<script lang="ts">
  import { Image, Link2, MessageSquareText, UploadCloud } from "@lucide/svelte";
  import type { InputKind } from "#lib/api";
  import QuotaBar from "#lib/components/account/QuotaBar.svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    onAnalyze,
  }: {
    onAnalyze: (payload: {
      kind: InputKind;
      content: string;
      file?: File;
      imageUrl?: string;
    }) => void;
  } = $props();

  let tab = $state<InputKind>("message");
  let value = $state("");
  let imageUrl = $state("");
  let selectedFile = $state<File | undefined>(undefined);

  $effect(() => {
    const current = imageUrl;
    return () => {
      if (current && current.startsWith("blob:")) {
        URL.revokeObjectURL(current);
      }
    };
  });

  function switchTab(next: InputKind) {
    tab = next;
    value = "";
    imageUrl = "";
    selectedFile = undefined;
  }

  function selectFile(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    selectedFile = file;
    imageUrl = URL.createObjectURL(file);
    value = file.name;
  }
</script>

<div class="overlay-input-view">
  <h1>{t("overlay.inputTitle")}</h1>
  <p>{t("overlay.inputSubtitle")}</p>
  <div class="overlay-input-card">
    <div class="tabs" role="tablist" aria-label={t("analyze.tabsAria")}>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "message"}
        class:active={tab === "message"}
        onclick={() => switchTab("message")}
      >
        <MessageSquareText size={17} /> {t("analyze.tabs.message")}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "url"}
        class:active={tab === "url"}
        onclick={() => switchTab("url")}
      >
        <Link2 size={17} /> {t("analyze.tabs.url")}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "screenshot"}
        class:active={tab === "screenshot"}
        onclick={() => switchTab("screenshot")}
      >
        <Image size={17} /> {t("analyze.tabs.screenshot")}
      </button>
    </div>

    {#if tab === "message"}
      <textarea
        bind:value
        placeholder={t("analyze.messagePlaceholder")}
        aria-label={t("analyze.messageAria")}
      ></textarea>
    {:else if tab === "url"}
      <label>
        <Link2 size={18} />
        <input
          bind:value
          placeholder={t("analyze.urlPlaceholder")}
          aria-label={t("analyze.urlAria")}
        />
      </label>
    {:else}
      <label class="overlay-upload">
        <input
          type="file"
          accept="image/*"
          onchange={(event) => selectFile(event.currentTarget.files?.[0])}
        />
        {#if imageUrl}
          <img src={imageUrl} alt={t("analyze.uploadedAlt")} />
        {:else}
          <UploadCloud size={27} />
        {/if}
        <strong>{value || t("overlay.uploadPrompt")}</strong>
      </label>
    {/if}

    <QuotaBar activeTab={tab} />

    <button
      type="button"
      class="button primary"
      disabled={!value.trim()}
      onclick={() =>
        onAnalyze({
          kind: tab,
          content: value.trim(),
          file: tab === "screenshot" ? selectedFile : undefined,
          imageUrl: imageUrl || undefined,
        })}
    >
      {t("analyze.submit")}
    </button>
  </div>
</div>
