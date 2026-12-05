<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { onMount, untrack } from "svelte";
  import WelcomeShell from "#lib/components/welcome/WelcomeShell.svelte";
  import { introStore, parseIntroStep, type IntroStep } from "#lib/state/intro.svelte.ts";

  const step = $derived(parseIntroStep(page.url.searchParams.get("step")));

  let direction = $state<1 | -1>(1);
  let prevStep: IntroStep = untrack(() => parseIntroStep(page.url.searchParams.get("step")));

  $effect(() => {
    const next = step;
    if (next !== prevStep) {
      direction = next > prevStep ? 1 : -1;
      prevStep = next;
    }
  });

  onMount(() => {
    if (!page.url.searchParams.has("step")) {
      void goto("/welcome?step=1", { replace: true, reset: false });
    }
  });

  function handleStepChange(target: IntroStep) {
    if (target === step) return;
    direction = target > step ? 1 : -1;
    prevStep = target;
    void goto(`/welcome?step=${target}`, { reset: false });
  }

  function handleComplete() {
    introStore.markSeen();
    void goto("/", { replace: true });
  }
</script>

<WelcomeShell {step} {direction} onStepChange={handleStepChange} onComplete={handleComplete} />
