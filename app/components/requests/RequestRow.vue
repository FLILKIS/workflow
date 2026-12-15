<script setup lang="ts">
import type { Density, WorkflowRequest } from '~/types/request'

const props = withDefaults(
  defineProps<{
    request: WorkflowRequest
    density?: Density
  }>(),
  { density: 'comfortable' },
)

const assigneeLabel = computed(() => props.request.assignee ?? 'Не назначен')
</script>

<template>
  <NuxtLink
    :to="`/requests/${request.id}`"
    class="request-row"
    :class="{ 'request-row--compact': density === 'compact' }"
  >
    <span class="request-row__id">#{{ request.id }}</span>
    <span class="request-row__title">{{ request.title }}</span>
    <span class="request-row__client col-extra">{{ request.client }}</span>
    <span class="request-row__assignee col-extra" :class="{ 'is-empty': !request.assignee }">{{ assigneeLabel }}</span>
    <span class="request-row__status">
      <RequestStatusBadge :status="request.status" />
    </span>
    <span class="request-row__priority">
      <RequestPriorityBadge :priority="request.priority" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.request-row {
  display: grid;
  grid-template-columns: 62px minmax(0, 1fr) 140px 110px minmax(120px, max-content) 130px;
  align-items: center;
  column-gap: 12px;
  min-height: 54px;
  padding: 10px 16px;
  border-top: 1px solid rgba(65, 62, 116, 0.55);
  color: var(--color-text);
  text-decoration: none;
  transition: background-color 0.14s ease;
}

.request-row:hover {
  background: rgba(47, 42, 106, 0.55);
  text-decoration: none;
}

.request-row:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: -2px;
  border-radius: 0;
}

.request-row--compact {
  min-height: 44px;
  padding: 6px 16px;
}

.request-row__id {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
  font-variant-numeric: tabular-nums;
}

.request-row__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--color-text);
}

.request-row__client,
.request-row__assignee {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text);
}

.request-row__assignee.is-empty {
  color: var(--color-text-soft);
}

.request-row__status,
.request-row__priority {
  display: flex;
  align-items: center;
  min-width: 0;
}

/* Планшет: как в макете 768 — без колонок «Клиент» и «Исполнитель» */
@media (max-width: 1023px) {
  .request-row {
    grid-template-columns: 62px minmax(0, 1fr) minmax(120px, max-content) 130px;
  }

  .col-extra {
    display: none;
  }
}
</style>
