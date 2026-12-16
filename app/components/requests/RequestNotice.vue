<script setup lang="ts">
defineProps<{
  text: string
}>()
</script>

<template>
  <div class="request-notice" role="status">
    <p class="request-notice__text">{{ text }}</p>
    <div v-if="$slots.default" class="request-notice__actions">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.request-notice {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.request-notice__text {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.request-notice__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
