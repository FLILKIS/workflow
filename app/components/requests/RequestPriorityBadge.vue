<script setup lang="ts">
import type { RequestPriority } from '~/types/request'
import { PRIORITY_META } from '~/utils/request-meta'

const props = defineProps<{ priority: RequestPriority }>()

const meta = computed(() => PRIORITY_META[props.priority])
</script>

<template>
  <span class="priority-badge" :style="{ color: meta.color }">
    <UiIcon :name="meta.icon" :size="16" class="priority-badge__icon" />
    <span class="priority-badge__label">{{ meta.label }}</span>
  </span>
</template>

<style scoped>
.priority-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  white-space: nowrap;
}

.priority-badge__icon {
  flex: 0 0 auto;
}
</style>
