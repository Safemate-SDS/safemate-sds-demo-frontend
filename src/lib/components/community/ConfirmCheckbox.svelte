<script lang="ts">
  import { Check } from "@lucide/svelte";
  import type { Snippet } from "svelte";

  let {
    checked = $bindable(false),
    children,
  }: {
    checked: boolean;
    children: Snippet;
  } = $props();
</script>

<label class="confirm-check">
  <input type="checkbox" bind:checked />
  <span>
    {#if checked}
      <Check size={13} />
    {/if}
  </span>
  <p>{@render children()}</p>
</label>
