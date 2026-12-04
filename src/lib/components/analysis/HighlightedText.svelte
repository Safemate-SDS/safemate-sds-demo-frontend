<script lang="ts">
  import type { AnalysisFlag, RiskLevel } from "#lib/api";

  let {
    content,
    riskLevel,
    flags = [],
  }: {
    content: string;
    riskLevel: RiskLevel;
    flags?: AnalysisFlag[];
  } = $props();

  interface Segment {
    text: string;
    highlighted: boolean;
  }

  const segments = $derived.by((): Segment[] => {
    const rawSpans = flags
      .map((flag) => flag.span)
      .filter((s): s is NonNullable<typeof s> => Boolean(s && s.end > s.start && s.start >= 0))
      .sort((a, b) => a.start - b.start);

    if (rawSpans.length > 0) {
      const merged: { start: number; end: number }[] = [];
      for (const s of rawSpans) {
        const start = Math.max(0, Math.min(content.length, s.start));
        const end = Math.max(start, Math.min(content.length, s.end));
        if (end <= start) continue;
        const last = merged[merged.length - 1];
        if (last && start <= last.end) {
          last.end = Math.max(last.end, end);
        } else {
          merged.push({ start, end });
        }
      }
      const out: Segment[] = [];
      let cursor = 0;
      for (const span of merged) {
        if (span.start > cursor) {
          out.push({ text: content.slice(cursor, span.start), highlighted: false });
        }
        out.push({ text: content.slice(span.start, span.end), highlighted: true });
        cursor = span.end;
      }
      if (cursor < content.length) {
        out.push({ text: content.slice(cursor), highlighted: false });
      }
      return out;
    }

    const regex =
      riskLevel === "SCAM"
        ? /(urgent|bank|verify|otp|account|http\S+|ធនាគារ|ចុចតំណ)/gi
        : riskLevel === "WARNING"
          ? /(winner|prize|free|offer|រង្វាន់|ឈ្នះ)/gi
          : null;

    if (!regex) return [{ text: content, highlighted: false }];

    const out: Segment[] = [];
    let lastIndex = 0;
    for (const match of content.matchAll(regex)) {
      const idx = match.index ?? 0;
      if (idx > lastIndex) {
        out.push({ text: content.slice(lastIndex, idx), highlighted: false });
      }
      out.push({ text: match[0], highlighted: true });
      lastIndex = idx + match[0].length;
    }
    if (lastIndex < content.length) {
      out.push({ text: content.slice(lastIndex), highlighted: false });
    }
    return out;
  });
</script>

{#each segments as seg, i (`${i}-${seg.highlighted}`)}
  {#if seg.highlighted}
    <mark>{seg.text}</mark>
  {:else}
    {seg.text}
  {/if}
{/each}
