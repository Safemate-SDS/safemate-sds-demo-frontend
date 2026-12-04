<script lang="ts">
  import { CheckCircle2 } from "@lucide/svelte";
  import { fly } from "svelte/transition";
  import { appState } from "#lib/state/app.svelte.ts";
</script>

{#if appState.toastMessage}
  <div class="toast" role="status" aria-live="polite" transition:fly={{ y: 14, duration: 200 }}>
    <CheckCircle2 size={18} />
    <span>{appState.toastMessage}</span>
  </div>
{/if}
