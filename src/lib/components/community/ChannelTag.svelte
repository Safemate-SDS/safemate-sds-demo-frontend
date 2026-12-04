<script lang="ts">
  import type { ChannelCode } from "#lib/api";
  import { t } from "#lib/i18n/index.svelte.ts";

  let { channel }: { channel: ChannelCode } = $props();
</script>

<span class="channel-tag">{t(`channel.${channel}`)}</span>
