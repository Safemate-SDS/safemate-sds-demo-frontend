<script lang="ts">
  import { ChevronDown, TriangleAlert, type LucideIcon } from "@lucide/svelte";
  import { slide } from "svelte/transition";
  import { t, tArray } from "#lib/i18n/index.svelte.ts";

  let {
    guideKey,
    Icon,
  }: {
    guideKey: string;
    Icon: LucideIcon;
  } = $props();

  let open = $state(false);
  const signs = $derived(tArray(`guide.items.${guideKey}.signs`));
</script>

<article class="panel guide-card" class:open>
  <span class="guide-icon">
    <Icon size={23} />
  </span>
  <h2>{t(`guide.items.${guideKey}.title`)}</h2>
  <p>{t(`guide.items.${guideKey}.summary`)}</p>
  <button type="button" aria-expanded={open} onclick={() => (open = !open)}>
    {t("guide.warningSigns")} <ChevronDown size={17} />
  </button>
  {#if open}
    <ul transition:slide={{ duration: 180 }}>
      {#each signs as sign (sign)}
        <li>
          <TriangleAlert size={14} /> {sign}
        </li>
      {/each}
    </ul>
  {/if}
</article>
