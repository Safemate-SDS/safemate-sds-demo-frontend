<script lang="ts">
  import { AlertTriangle, BadgeCheck, Clock3 } from "@lucide/svelte";
  import type { ReportStatus } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";

  let { status }: { status: ReportStatus } = $props();
</script>

<span class={`status-badge ${status}`}>
  {#if status === "verified"}
    <BadgeCheck size={13} />
  {:else if status === "review"}
    <Clock3 size={13} />
  {:else}
    <AlertTriangle size={13} />
  {/if}
  {t(`reportStatus.${status}`)}
</span>
