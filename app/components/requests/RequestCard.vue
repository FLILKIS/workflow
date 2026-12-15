<script setup lang="ts">
import type { Density, WorkflowRequest } from '~/types/request'

withDefaults(
  defineProps<{
    request: WorkflowRequest
    density?: Density
  }>(),
  { density: 'comfortable' },
)
</script>

<template>
  <NuxtLink
    :to="`/requests/${request.id}`"
    class="request-card"
    :class="{ 'request-card--compact': density === 'compact' }"
  >
    <span class="request-card__id">#{{ request.id }}</span>
    <span class="request-card__title">{{ request.title }}</span>

    <span class="request-card__meta">
      <span class="request-card__client">{{ request.client }}</span>
      <span class="request-card__assignee" :class="{ 'is-empty': !request.assignee }">
        {{ request.assignee ?? 'Не назначен' }}
      </span>
    </span>

    <span class="request-card__badges">
      <RequestStatusBadge :status="request.status" />
      <RequestPriorityBadge :priority="request.priority" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.request-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  border-top: 1px solid rgba(65, 62, 116, 0.55);
  color: var(--color-text);
  text-decoration: none;
  transition: background-color 0.14s ease;
}

.request-card:first-child {
  border-top: 0;
}

.request-card:hover {
  background: rgba(47, 42, 106, 0.55);
  text-decoration: none;
}

.request-card:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: -2px;
  border-radius: 0;
}

.request-card--compact {
  gap: 4px;
  padding: 8px 16px;
}

.request-card__id {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
  font-variant-numeric: tabular-nums;
}

.request-card__title {
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--color-text);
}

.request-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text);
}

.request-card__assignee.is-empty {
  color: var(--color-text-soft);
}

.request-card__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}
</style>
