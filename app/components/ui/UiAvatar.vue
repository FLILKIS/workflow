<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    initials: string
    size?: number
  }>(),
  { size: 32 },
)

const style = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  fontSize: `${Math.max(10, Math.round(props.size * 0.375))}px`,
}))
</script>

<template>
  <span class="ui-avatar" :style="style" aria-hidden="true">{{ initials }}</span>
</template>

<style scoped>
.ui-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: var(--radius-full);
  background: var(--color-surface-3);
  color: var(--color-link);
  font-weight: 600;
  line-height: 16px;
  letter-spacing: 0.01em;
  user-select: none;
}
</style>
