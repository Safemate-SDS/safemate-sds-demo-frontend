<script lang="ts">
  import { Moon, Sun } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";
  import { themeStore } from "#lib/state/theme.svelte.ts";

  let { compact = false }: { compact?: boolean } = $props();

  const isDark = $derived(themeStore.theme === "dark");
</script>

<button
  type="button"
  class="theme-toggle"
  class:compact
  onclick={() => themeStore.toggleTheme()}
  aria-label={isDark ? t("nav.switchToLight") : t("nav.switchToDark")}
  title={isDark ? t("nav.lightMode") : t("nav.darkMode")}
>
  {#if isDark}
    <Sun size={17} />
  {:else}
    <Moon size={17} />
  {/if}
  {#if compact}
    <span>{isDark ? t("nav.lightMode") : t("nav.darkMode")}</span>
  {/if}
</button>
