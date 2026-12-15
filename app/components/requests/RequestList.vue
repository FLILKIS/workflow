<script setup lang="ts">
import type { Density, WorkflowRequest } from '~/types/request'

withDefaults(
  defineProps<{
    requests: WorkflowRequest[]
    density?: Density
    label?: string
  }>(),
  { density: 'comfortable', label: 'Список заявок' },
)
</script>

<template>
  <div class="request-list">
    <RequestTable :requests="requests" :density="density" :label="label" class="request-list__table" />

    <ul class="request-list__cards" :aria-label="label">
      <li v-for="request in requests" :key="request.id">
        <RequestCard :request="request" :density="density" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.request-list__cards {
  display: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  overflow: hidden;
}

@media (max-width: 767px) {
  .request-list__table {
    display: none;
  }

  .request-list__cards {
    display: block;
  }
}
</style>
