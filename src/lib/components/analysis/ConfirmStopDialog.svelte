<script lang="ts">
  import { Shield } from "@lucide/svelte";
  import { AlertDialog } from "bits-ui";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    open = $bindable(false),
    onKeep,
    onStop,
  }: {
    open: boolean;
    onKeep: () => void;
    onStop: () => void;
  } = $props();
</script>

<AlertDialog.Root bind:open>
  <AlertDialog.Portal>
    <AlertDialog.Overlay class="confirm-stop-backdrop" />
    <AlertDialog.Content class="confirm-stop-dialog">
      <span>
        <Shield size={24} />
      </span>
      <AlertDialog.Title level={2}>
        {#snippet child({ props })}
          <h2 {...props}>{t("overlay.stopTitle")}</h2>
        {/snippet}
      </AlertDialog.Title>
      <AlertDialog.Description>
        {#snippet child({ props })}
          <p {...props}>{t("overlay.stopDesc")}</p>
        {/snippet}
      </AlertDialog.Description>
      <AlertDialog.Action class="button primary" onclick={onKeep}>
        {t("overlay.keepBackground")}
      </AlertDialog.Action>
      <AlertDialog.Cancel class="button secondary" onclick={onStop}>
        {t("overlay.stopButton")}
      </AlertDialog.Cancel>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
