<script lang="ts">
  import { Check } from "@lucide/svelte";
  import { riskToClass, type RejectionReasonCode, type Report } from "#lib/api";
  import { i18n, t } from "#lib/i18n/index.svelte.ts";
  import { appState } from "#lib/state/app.svelte.ts";

  let { report }: { report: Report } = $props();

  const reasons: RejectionReasonCode[] = ["NOT_ENOUGH_INFO", "CANNOT_VERIFY", "PERSONAL_DATA"];
  let reason = $state<RejectionReasonCode>("NOT_ENOUGH_INFO");

  const riskClass = $derived(riskToClass(report.riskLevel));
  const timeLabel = $derived(i18n.formatRelativeTime(report.createdAt));

  async function approve() {
    await appState.updateReport(report.id, { status: "verified" });
    appState.toast(t("toast.approved"));
  }

  async function reject() {
    await appState.updateReport(report.id, { status: "rejected", rejectionReason: reason });
    appState.toast(t("toast.rejected"));
  }
</script>

<tr>
  <td>
    <p>{report.message}</p>
    <small>{report.author}</small>
  </td>
  <td>
    <span class="type-chip">{t(`scamType.${report.scamType}`)}</span>
  </td>
  <td>
    <span class={`risk-score-text ${riskClass}`}>{report.score}</span>
  </td>
  <td>{report.gotToo}</td>
  <td>{timeLabel}</td>
  <td>
    <div class="moderation-actions">
      <button type="button" class="approve" onclick={approve}>
        <Check size={13} /> {t("moderation.approve")}
      </button>
      <select bind:value={reason} aria-label={t("moderation.rejectionReasonAria")}>
        {#each reasons as item (item)}
          <option value={item}>{t(`myReports.rejectionReasons.${item}`)}</option>
        {/each}
      </select>
      <button type="button" onclick={reject}>{t("moderation.reject")}</button>
      <button type="button" onclick={() => appState.toast(t("toast.markedDuplicate"))}>
        {t("moderation.duplicate")}
      </button>
      <button type="button" onclick={() => appState.toast(t("toast.merged"))}>
        {t("moderation.merge")}
      </button>
    </div>
  </td>
</tr>
