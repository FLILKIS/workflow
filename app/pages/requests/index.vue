<script setup lang="ts">
import type { CreateRequestFormPayload } from '~/composables/useRequests'
import { PAGE_SIZE } from '~/utils/request-query'

useHead({
  title: 'Заявки — WorkFlow',
})

const { density } = useDensity()
const {
  filters,
  page,
  list,
  meta,
  total,
  totalAll,
  stats,
  loading,
  errorInfo,
  errorText,
  activeSearch,
  hasFilters,
  showIncompleteNotice,
  assigneeOptions,
  customerOptions,
  onFiltersUpdate,
  clearSearch,
  resetFilters,
  setPage,
  retry,
  simulateFailure,
  createRequest,
  dismissIncomplete,
} = useRequests()

const createOpen = ref(false)
const createSubmitting = ref(false)
const createError = ref('')

function openCreate(): void {
  createError.value = ''
  createOpen.value = true
}

async function onCreate(payload: CreateRequestFormPayload): Promise<void> {
  if (createSubmitting.value) return
  createSubmitting.value = true
  createError.value = ''
  try {
    const created = await createRequest(payload)
    createOpen.value = false
    await navigateTo(`/requests/${created.id}`)
  } catch (caught) {
    const info = parseApiError(caught)
    createError.value = `${info.title}: ${info.message}`
  } finally {
    createSubmitting.value = false
  }
}
</script>

<template>
  <div class="page-container page-content">
    <header class="page-header">
      <h1 class="page-title">Рабочий день под контролем</h1>
      <p class="page-subtitle">Заявки, которые требуют вашего внимания</p>
    </header>

    <!-- Результат поиска: «По запросу «…» найдено: N» + сброс -->
    <RequestNotice
      v-if="activeSearch && !loading && !errorInfo && meta"
      :text="`По запросу «${activeSearch}» найдено: ${total}`"
    >
      <UiButton variant="secondary" @click="clearSearch">Сбросить поиск</UiButton>
    </RequestNotice>

    <!-- Неполные данные в одной из записей -->
    <RequestNotice
      v-else-if="showIncompleteNotice"
      text="Часть данных заявки недоступна. Остальные обращения отображаются."
    >
      <UiButton variant="secondary" @click="dismissIncomplete">Понятно</UiButton>
    </RequestNotice>

    <KpiGrid :stats="stats" />

    <section class="requests" aria-labelledby="requests-title">
      <h2 id="requests-title" class="section-title">Заявки</h2>

      <div class="requests__create">
        <UiButton variant="primary" @click="openCreate">Создать заявку</UiButton>
      </div>

      <RequestFilters
        :model-value="filters"
        :assignees="assigneeOptions"
        @update:model-value="onFiltersUpdate"
      />

      <div class="requests__utility">
        <p class="requests__count" role="status" aria-live="polite">
          <template v-if="!loading && !errorInfo && meta">Найдено: {{ total }} из {{ totalAll }}</template>
        </p>
        <RequestFailureSwitch :disabled="loading" @fail="simulateFailure" />
      </div>

      <!-- Загрузка -->
      <RequestSkeleton v-if="loading" />

      <!-- Ошибка загрузки: 429/500/сеть, с повтором запроса -->
      <UiStatePanel
        v-else-if="errorInfo && errorText"
        tone="error"
        :icon="errorInfo.kind === 'rate-limit' ? 'clock' : 'alert'"
        :title="errorText.title"
        :description="errorText.description"
      >
        <UiButton variant="primary" @click="retry">Повторить загрузку</UiButton>
      </UiStatePanel>

      <!-- Пустой ответ API без активных фильтров -->
      <UiStatePanel
        v-else-if="list.length === 0 && !hasFilters"
        icon="inbox"
        title="Заявок пока нет"
        description="Обращения появятся здесь после создания."
      >
        <UiButton variant="primary" @click="openCreate">Создать заявку</UiButton>
      </UiStatePanel>

      <!-- Пустой результат при активных поиске/фильтрах -->
      <UiStatePanel
        v-else-if="list.length === 0"
        icon="search"
        title="Ничего не найдено"
        description="Попробуйте изменить запрос или сбросить фильтры."
      >
        <UiButton variant="secondary" @click="resetFilters">Сбросить фильтры</UiButton>
      </UiStatePanel>

      <template v-else>
        <RequestList id="requests-list" :requests="list" :density="density" />
        <RequestPagination :page="page" :page-size="PAGE_SIZE" :total="total" @update:page="setPage" />
      </template>
    </section>

    <CreateRequestModal
      v-model:open="createOpen"
      :customers="customerOptions"
      :submitting="createSubmitting"
      :submit-error="createError"
      @create="onCreate"
    />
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

@media (min-width: 768px) {
  .requests__create :deep(.ui-btn) {
    width: auto;
  }
}
</style>
