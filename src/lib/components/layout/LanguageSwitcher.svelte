<script lang="ts">
  import { Globe2 } from "@lucide/svelte";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";

  let { compact = false }: { compact?: boolean } = $props();
</script>

<div class="language-switcher" class:compact role="group" aria-label={t("nav.language")}>
  {#if !compact}
    <Globe2 size={14} />
  {/if}
  <button
    type="button"
    class:active={i18n.language === "en"}
    aria-pressed={i18n.language === "en"}
    onclick={() => i18n.setLanguage("en")}
  >
    EN
  </button>
  <i aria-hidden="true"></i>
  <button
    type="button"
    class:active={i18n.language === "km"}
    aria-pressed={i18n.language === "km"}
    onclick={() => i18n.setLanguage("km")}
  >
    ខ្មែរ
  </button>
</div>
