<script setup lang="ts">
import type { DataScenario, RequestFilterState, RequestPriority } from '~/types/request'
import { priorityWeight } from '~/utils/request-meta'

useHead({
  title: 'Заявки — WorkFlow',
})

const route = useRoute()
const router = useRouter()
const { user } = useAuth()
const { density } = useDensity()
const { requests, pending, error, loaded, scenario, stats, load, addRequest } = useRequests()

const PAGE_SIZE = 12
const SCENARIOS: DataScenario[] = ['ready', 'loading', 'empty', 'error']

function emptyFilters(): RequestFilterState {
  return { search: '', status: 'all', priority: 'all', assignee: 'all', sort: 'new' }
}

const filters = ref<RequestFilterState>(emptyFilters())
const page = ref(1)
const createOpen = ref(false)

const initialScenario = (() => {
  const value = route.query.state
  return typeof value === 'string' && (SCENARIOS as string[]).includes(value) ? (value as DataScenario) : null
})()

if (initialScenario) scenario.value = initialScenario

const filtered = computed(() => {
  const f = filters.value
  const query = f.search.trim().toLowerCase()

  const list = requests.value.filter((item) => {
    if (f.status !== 'all' && item.status !== f.status) return false
    if (f.priority !== 'all' && item.priority !== f.priority) return false
    if (f.assignee === 'none' && item.assignee) return false
    if (f.assignee !== 'all' && f.assignee !== 'none' && item.assignee !== f.assignee) return false
    if (query) {
      const haystack = `#${item.id} ${item.id} ${item.title} ${item.client}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })

  const sorted = [...list]
  switch (f.sort) {
    case 'new':
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id.localeCompare(a.id),
      )
      break
    case 'old':
      sorted.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id.localeCompare(b.id),
      )
      break
    case 'priority':
      sorted.sort(
        (a, b) =>
          priorityWeight(b.priority) - priorityWeight(a.priority) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      break
    case 'title':
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
      break
  }
  return sorted
})

const total = computed(() => filtered.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const paged = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

const showSkeleton = computed(
  () => scenario.value === 'loading' || (pending.value && requests.value.length === 0 && !error.value),
)

watch(
  filters,
  () => {
    page.value = 1
  },
  { deep: true },
)

watch(totalPages, (max) => {
  if (page.value > max) page.value = max
})

watch(scenario, (value) => {
  router.replace({ query: value === 'ready' ? {} : { state: value } })
  load()
})

onMounted(() => {
  load()
})

function resetFilters(): void {
  filters.value = emptyFilters()
}

function onCreate(payload: {
  title: string
  client: string
  priority: RequestPriority
  description: string
}): void {
  const created = addRequest({ ...payload, author: user.value.name })
  if (created) {
    resetFilters()
    page.value = 1
  }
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

      <RequestFilters v-model="filters" />

      <div class="requests__utility">
        <p class="requests__count" role="status" aria-live="polite">
          <template v-if="!showSkeleton && !error && requests.length > 0">
            Найдено: {{ total }} из {{ requests.length }}
          </template>
        </p>
        <RequestStateSwitch v-model="scenario" />
      </div>

      <RequestSkeleton v-if="showSkeleton" />

      <UiStatePanel
        v-else-if="error"
        tone="error"
        icon="alert"
        title="Не удалось загрузить заявки"
        description="Сервис временно недоступен. Попробуйте ещё раз."
      >
        <UiButton variant="primary" @click="load()">Повторить загрузку</UiButton>
      </UiStatePanel>

      <UiStatePanel
        v-else-if="requests.length === 0"
        icon="inbox"
        title="Заявок пока нет"
        description="Обращения появятся здесь после создания."
      >
        <UiButton variant="primary" @click="createOpen = true">Создать заявку</UiButton>
      </UiStatePanel>

      <UiStatePanel
        v-else-if="total === 0"
        icon="search"
        title="Ничего не найдено"
        description="Попробуйте изменить условия поиска или сбросить фильтры."
      >
        <UiButton variant="secondary" @click="resetFilters">Сбросить фильтры</UiButton>
      </UiStatePanel>

      <template v-else>
        <RequestList id="requests-list" :requests="paged" :density="density" />
        <RequestPagination
          :page="page"
          :page-size="PAGE_SIZE"
          :total="total"
          @update:page="page = $event"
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
