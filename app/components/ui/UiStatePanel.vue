<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string
    title: string
    description?: string
    tone?: 'default' | 'error'
    compact?: boolean
  }>(),
  { tone: 'default' },
)
</script>

<template>
  <div
    class="state-panel"
    :class="[`state-panel--${tone}`, { 'state-panel--compact': compact }]"
    :role="tone === 'error' ? 'alert' : 'status'"
  >
    <span v-if="icon" class="state-panel__icon">
      <UiIcon :name="icon" :size="20" />
    </span>
    <h2 class="state-panel__title">{{ title }}</h2>
    <p v-if="description" class="state-panel__text">{{ description }}</p>
    <div v-if="$slots.default" class="state-panel__actions">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 238px;
  padding: 40px 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  text-align: center;
}

.state-panel--compact {
  min-height: 0;
  padding: 32px 24px;
}

.state-panel__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
  background: var(--color-surface-2);
  color: var(--color-text-soft);
}

.state-panel--error .state-panel__icon {
  background: rgba(255, 145, 174, 0.12);
  color: var(--priority-critical);
}

.state-panel__title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
  color: var(--color-text);
}

.state-panel__text {
  max-width: 560px;
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

.state-panel__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 4px;
}
</style>
