<script setup lang="ts">
withDefaults(
  defineProps<{
    rows?: number
    label?: string
  }>(),
  { rows: 6, label: 'Загружаем заявки…' },
)
</script>

<template>
  <div class="request-skeleton" role="status" aria-live="polite" aria-busy="true">
    <p class="request-skeleton__label">{{ label }}</p>
    <div class="request-skeleton__rows" aria-hidden="true">
      <div v-for="row in rows" :key="row" class="request-skeleton__row">
        <span class="request-skeleton__bar request-skeleton__bar--sm" />
        <span class="request-skeleton__bar request-skeleton__bar--lg" />
        <span class="request-skeleton__bar request-skeleton__bar--md" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.request-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.request-skeleton__label {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

.request-skeleton__rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.request-skeleton__row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 16px;
  border-radius: 2px;
  background: var(--color-surface-2);
  overflow: hidden;
}

.request-skeleton__bar {
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    rgba(142, 136, 168, 0.28) 0%,
    rgba(185, 179, 212, 0.55) 50%,
    rgba(142, 136, 168, 0.28) 100%
  );
  background-size: 200% 100%;
  animation: request-skeleton-shimmer 1.4s ease-in-out infinite;
}

.request-skeleton__bar--sm {
  width: 12%;
}

.request-skeleton__bar--lg {
  width: 46%;
}

.request-skeleton__bar--md {
  width: 20%;
  margin-left: auto;
}

@keyframes request-skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
