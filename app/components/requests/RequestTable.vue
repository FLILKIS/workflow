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
  <div class="request-table" role="region" :aria-label="label">
    <div class="request-table__head" aria-hidden="true">
      <span>Номер</span>
      <span>Заявка</span>
      <span class="col-extra">Клиент</span>
      <span class="col-extra">Исполнитель</span>
      <span>Статус</span>
      <span>Приоритет</span>
    </div>
    <ul class="request-table__list">
      <li v-for="request in requests" :key="request.id">
        <RequestRow :request="request" :density="density" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.request-table {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  overflow: hidden;
}

.request-table__head {
  display: grid;
  grid-template-columns: 62px minmax(0, 1fr) 140px 110px minmax(120px, max-content) 130px;
  align-items: center;
  column-gap: 12px;
  min-height: 48px;
  padding: 16px;
  background: var(--color-surface-2);
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  color: var(--color-text-soft);
}

.request-table__list {
  display: block;
}

.request-table__list > li:first-child :deep(.request-row) {
  border-top: 0;
}

/* Планшет: как в макете 768 — без колонок «Клиент» и «Исполнитель» */
@media (max-width: 1023px) {
  .request-table__head {
    grid-template-columns: 62px minmax(0, 1fr) minmax(120px, max-content) 130px;
  }

  .request-table__head .col-extra {
    display: none;
  }
}
</style>
