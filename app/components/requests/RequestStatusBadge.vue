<script setup lang="ts">
import type { RequestStatus } from '~/types/request'
import { STATUS_META } from '~/utils/request-meta'

const props = defineProps<{ status: RequestStatus }>()

const meta = computed(() => STATUS_META[props.status])
</script>

<template>
  <span class="status-badge" :style="{ backgroundColor: meta.bg, color: meta.fg }">
    <span class="status-badge__dot" :style="{ backgroundColor: meta.fg }" aria-hidden="true" />
    <span class="status-badge__label">{{ meta.label }}</span>
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  white-space: nowrap;
}

.status-badge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: 0 0 auto;
}
</style>
