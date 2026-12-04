<script lang="ts">
  let { label, value }: { label: string; value: string } = $props();
</script>

<div class="stat-card">
  <strong>{value}</strong>
  <span>{label}</span>
</div>
