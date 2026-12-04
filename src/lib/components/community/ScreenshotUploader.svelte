<script lang="ts">
  import { ImagePlus, X } from "@lucide/svelte";
  import { t } from "#lib/i18n/index.svelte.ts";

  let {
    images = $bindable<string[]>([]),
  }: {
    images: string[];
  } = $props();

  let inputEl = $state<HTMLInputElement | null>(null);

  function addFiles(files?: FileList | null) {
    if (!files) return;
    const added = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, 3 - images.length)
      .map((file) => URL.createObjectURL(file));
    images = [...images, ...added];
  }

  function removeImage(url: string) {
    if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    images = images.filter((item) => item !== url);
  }
</script>

<div class="screenshot-uploader">
  <button type="button" onclick={() => inputEl?.click()} disabled={images.length >= 3}>
    <ImagePlus size={21} />
    <span>{t("reportForm.uploadScreenshots")}</span>
    <small>{t("reportForm.upTo3")}</small>
  </button>

  <input
    bind:this={inputEl}
    hidden
    type="file"
    accept="image/*"
    multiple
    onchange={(event) => addFiles(event.currentTarget.files)}
  />

  {#each images as image, index (image)}
    <div class="screenshot-thumb">
      <img src={image} alt={t("reportForm.uploadedScreenshotAlt", { index: index + 1 })} />
      <button
        type="button"
        aria-label={t("reportForm.removeScreenshot")}
        onclick={() => removeImage(image)}
      >
        <X size={14} />
      </button>
    </div>
  {/each}
</div>
