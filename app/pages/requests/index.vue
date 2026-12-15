<script setup lang="ts">
import type { RequestPriority } from '~/types/request'

useHead({
  title: 'Заявки — WorkFlow',
})

const { density } = useDensity()
const {
  filters,
  requests,
  pending,
  error,
  stats,
  page,
  pageSize,
  total,
  isEmpty,
  isFilteredEmpty,
  hasActiveFilters,
  hasPartialData,
  retry,
  setPage,
  resetFilters,
  simulateError,
} = useRequests()

const createOpen = ref(false)
const partialDismissed = ref(false)

const activeSearch = computed(() => filters.value.search.trim())

function resetSearch(): void {
  filters.value = { ...filters.value, search: '' }
}

function onCreate(_payload: {
  title: string
  client: string
  priority: RequestPriority
  description: string
}): void {
  createOpen.value = false
}
</script>

<template>
  <div class="page-container page-content">
    <header class="page-header">
      <h1 class="page-title">Рабочий день под контролем</h1>
      <p class="page-subtitle">Заявки, которые требуют вашего внимания</p>
    </header>

    <KpiGrid :stats="stats" />

    <section class="requests" aria-labelledby="requests-title">
      <h2 id="requests-title" class="section-title">Заявки</h2>

      <div class="requests__create">
        <UiButton variant="primary" @click="createOpen = true">Создать заявку</UiButton>
      </div>

      <!-- Результаты поиска -->
      <div v-if="activeSearch && !pending && !error && hasActiveFilters" class="requests__notice" role="status">
        <span>По запросу «{{ activeSearch }}» найдено: <strong>{{ total }}</strong></span>
        <button type="button" class="requests__notice-action" @click="resetSearch">Сбросить поиск</button>
      </div>

      <!-- Часть данных недоступна -->
      <div v-if="hasPartialData && !partialDismissed && !pending && !error" class="requests__notice requests__notice--warn">
        <span>Часть данных заявки недоступна. Остальные обращения отображаются.</span>
        <button type="button" class="requests__notice-action" @click="partialDismissed = true">Понятно</button>
      </div>

      <RequestFilters v-model="filters" />

      <div class="requests__utility">
        <p class="requests__count" role="status" aria-live="polite">
          <template v-if="!pending && !error">Найдено: {{ total }}</template>
        </p>
        <div class="requests__debug">
          <span>Проверка ошибок:</span>
          <button type="button" @click="simulateError('429')">429</button>
          <button type="button" @click="simulateError('500')">500</button>
        </div>
      </div>

      <RequestSkeleton v-if="pending" />

      <UiStatePanel
        v-else-if="error"
        tone="error"
        icon="alert"
        :title="error.title"
        :description="error.detail"
      >
        <UiButton v-if="error.retriable" variant="primary" @click="retry()">Повторить загрузку</UiButton>
      </UiStatePanel>

      <UiStatePanel
        v-else-if="isEmpty && !hasActiveFilters"
        icon="inbox"
        title="Заявок пока нет"
        description="Обращения появятся здесь после создания."
      >
        <UiButton variant="primary" @click="createOpen = true">Создать заявку</UiButton>
      </UiStatePanel>

      <UiStatePanel
        v-else-if="isFilteredEmpty"
        icon="search"
        title="Ничего не найдено"
        description="Попробуйте изменить запрос или сбросить фильтры."
      >
        <UiButton variant="secondary" @click="resetFilters">Сбросить фильтры</UiButton>
      </UiStatePanel>

      <template v-else>
        <RequestList id="requests-list" :requests="requests" :density="density" />
        <RequestPagination
          :page="page"
          :page-size="pageSize"
          :total="total"
          @update:page="setPage"
        />
      </template>
    </section>

    <CreateRequestModal v-model:open="createOpen" @create="onCreate" />
  </div>
</template>

<style scoped>
.requests {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.requests__create {
  display: flex;
}

.requests__create :deep(.ui-btn) {
  width: 100%;
}

.requests__notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  font-size: 13px;
  line-height: 18px;
  color: var(--color-text-soft);
}

.requests__notice strong {
  color: var(--color-text);
}

.requests__notice--warn {
  border-color: var(--priority-high);
}

.requests__notice-action {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--color-link);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.requests__notice-action:hover {
  text-decoration: underline;
}

.requests__utility {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.requests__count {
  margin: 0;
  min-height: 16px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.requests__debug {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  line-height: 16px;
  color: var(--color-text-soft);
  opacity: 0.7;
}

.requests__debug button {
  padding: 2px 8px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-soft);
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}

.requests__debug button:hover {
  color: var(--color-text);
  background: var(--color-surface-2);
}

@media (min-width: 768px) {
  .requests__create :deep(.ui-btn) {
    width: auto;
  }
}
</style>