<script setup lang="ts">
defineProps<{
  label: string
  value: number | string
  caption: string
}>()
</script>

<template>
  <article class="kpi-card">
    <p class="kpi-card__label">{{ label }}</p>
    <p class="kpi-card__value">{{ value }}</p>
    <p class="kpi-card__caption">{{ caption }}</p>
  </article>
</template>

<style scoped>
.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.kpi-card__label {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.kpi-card__value {
  margin: 0;
  font-size: 24px;
  line-height: 31px;
  font-weight: 700;
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.kpi-card__caption {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
  overflow-wrap: anywhere;
}

@media (min-width: 768px) {
  .kpi-card__value {
    font-size: 32px;
    line-height: 40px;
  }
}
</style>
