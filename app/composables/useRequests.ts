import { computed, ref, watch } from 'vue'
import type {
  AssignmentFilter,
  CategoriesResponse,
  CustomersResponse,
  RequestDetail,
  ApiRequestPriority as ApiPriority,
  RequestsResponse,
  ApiRequestStatus as ApiStatus,
  UsersResponse,
} from '~/types/api'
import type {
  KpiStat,
  RequestFilterState,
  RequestPriority,
  RequestStatus,
  SortOption,
  WorkflowRequest,
} from '~/types/request'
import { REQUEST_PRIORITIES, REQUEST_STATUSES } from '~/types/request'
import { priorityLabel, statusLabel } from '~/utils/request-meta'
import {
  hasIncompleteRecords,
  toErrorMessage,
  toKpiStats,
  toWorkflowRequest,
  toWorkflowRequestList,
  type Dictionaries,
  type ErrorMessage,
} from '~/utils/api-transform'
import { useDebounce } from './useDebounce'

const PAGE_SIZE = 12

const SORT_TO_API: Record<SortOption, { sortBy: 'createdAt' | 'priority' | 'title'; sortOrder: 'asc' | 'desc' }> = {
  new: { sortBy: 'createdAt', sortOrder: 'desc' },
  old: { sortBy: 'createdAt', sortOrder: 'asc' },
  priority: { sortBy: 'priority', sortOrder: 'desc' },
  title: { sortBy: 'title', sortOrder: 'asc' },
}

const VALID_SORTS: SortOption[] = ['new', 'old', 'priority', 'title']

function firstString(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return ''
}

function firstNumber(value: unknown): number | undefined {
  const raw = firstString(value)
  if (!raw) return undefined
  const num = Number(raw)
  return Number.isFinite(num) ? num : undefined
}

function errorStatusCode(error: unknown): number | undefined {
  const err = error as { statusCode?: number; status?: number } | null
  return err?.statusCode ?? err?.status
}

function errorFallbackMessage(error: unknown): string | undefined {
  const err = error as { data?: { message?: string }; message?: string } | null
  return err?.data?.message ?? err?.message
}

/** Справочники: GET /api/users, /api/customers, /api/categories. */
export function useRequestDictionaries() {
  const { data: usersData, pending: usersPending, error: usersError, refresh: refreshUsers } =
    useFetch<UsersResponse>('/api/users', { key: 'dictionaries-users' })
  const { data: customersData, pending: customersPending, error: customersError, refresh: refreshCustomers } =
    useFetch<CustomersResponse>('/api/customers', { key: 'dictionaries-customers' })
  const { data: categoriesData, pending: categoriesPending, error: categoriesError, refresh: refreshCategories } =
    useFetch<CategoriesResponse>('/api/categories', { key: 'dictionaries-categories' })

  const dictionaries = computed<Dictionaries>(() => ({
    users: usersData.value?.items ?? [],
    customers: customersData.value?.items ?? [],
    categories: categoriesData.value?.items ?? [],
  }))

  function refreshAll() {
    refreshUsers()
    refreshCustomers()
    refreshCategories()
  }

  return {
    dictionaries,
    pending: computed(() => usersPending.value || customersPending.value || categoriesPending.value),
    error: computed(() => usersError.value ?? customersError.value ?? categoriesError.value),
    refreshAll,
  }
}

/**
 * Список заявок (GET /api/requests) через useAsyncData.
 * Поиск, фильтры, сортировка и страница хранятся в query-параметрах URL,
 * поэтому прямая ссылка полностью восстанавливает состояние страницы.
 */
export function useRequests() {
  const route = useRoute()
  const router = useRouter()
  const dict = useRequestDictionaries()

  // --- Состояние из URL -----------------------------------------------------
  const urlSearch = computed(() => firstString(route.query.q).trim())

  const urlStatus = computed<RequestStatus | 'all'>(() => {
    const raw = firstString(route.query.status)
    return REQUEST_STATUSES.includes(raw as RequestStatus) ? (raw as RequestStatus) : 'all'
  })

  const urlPriority = computed<RequestPriority | 'all'>(() => {
    const raw = firstString(route.query.priority)
    return REQUEST_PRIORITIES.includes(raw as RequestPriority) ? (raw as RequestPriority) : 'all'
  })

  const urlAssignee = computed<string>(() => firstString(route.query.assignee) || 'all')

  const urlSort = computed<SortOption>(() => {
    const raw = firstString(route.query.sort)
    return VALID_SORTS.includes(raw as SortOption) ? (raw as SortOption) : 'new'
  })

  const page = computed(() => Math.max(1, firstNumber(route.query.page) ?? 1))

  // --- Поиск с debounce -----------------------------------------------------
  const searchInput = ref(urlSearch.value)
  const debouncedSearch = useDebounce(searchInput, 400)

  watch(debouncedSearch, (value) => {
    const next = value.trim()
    if (next === urlSearch.value) return
    updateQuery({ q: next || undefined, page: undefined })
  })

  // Внешнее изменение URL (прямая ссылка, назад/вперёд) синхронизирует input
  watch(urlSearch, (value) => {
    if (value !== searchInput.value.trim()) searchInput.value = value
  })

  // --- v-model для RequestFilters ------------------------------------------
  const filters = computed<RequestFilterState>({
    get: () => ({
      search: searchInput.value,
      status: urlStatus.value,
      priority: urlPriority.value,
      assignee: urlAssignee.value,
      sort: urlSort.value,
    }),
    set: (value) => {
      if (value.search !== searchInput.value) {
        searchInput.value = value.search
      }
      const patch: Record<string, string | undefined> = {}
      let resetPage = false
      if (value.status !== urlStatus.value) {
        patch.status = value.status === 'all' ? undefined : value.status
        resetPage = true
      }
      if (value.priority !== urlPriority.value) {
        patch.priority = value.priority === 'all' ? undefined : value.priority
        resetPage = true
      }
      if (value.assignee !== urlAssignee.value) {
        patch.assignee = value.assignee === 'all' ? undefined : value.assignee
        resetPage = true
      }
      if (value.sort !== urlSort.value) {
        patch.sort = value.sort === 'new' ? undefined : value.sort
        resetPage = true
      }
      if (Object.keys(patch).length === 0) return
      updateQuery({ ...patch, ...(resetPage ? { page: undefined } : {}) })
    },
  })

  // --- Запрос к API ---------------------------------------------------------
  const apiQuery = computed<Record<string, string | number>>(() => {
    const result: Record<string, string | number> = {
      page: page.value,
      perPage: PAGE_SIZE,
    }
    if (urlSearch.value) result.q = urlSearch.value
    if (urlStatus.value !== 'all') result.status = urlStatus.value as ApiStatus
    if (urlPriority.value !== 'all') result.priority = urlPriority.value as ApiPriority

    if (urlAssignee.value === 'none') {
      result.assignment = 'unassigned' satisfies AssignmentFilter
    } else if (urlAssignee.value !== 'all') {
      const user = dict.dictionaries.value.users.find(
        (u) => u.shortName === urlAssignee.value || u.name === urlAssignee.value,
      )
      if (user) result.assigneeId = user.id
    }

    const sort = SORT_TO_API[urlSort.value]
    result.sortBy = sort.sortBy
    result.sortOrder = sort.sortOrder
    return result
  })

  // Симуляция временной ошибки (для проверки 429/500 и повтора запроса)
  const simulate = ref<'429' | '500' | undefined>(undefined)

  const { data, pending, error, refresh, status: fetchStatus } = useAsyncData<RequestsResponse>(
    'requests-list',
    () =>
      $fetch<RequestsResponse>('/api/requests', {
        query: {
          ...apiQuery.value,
          ...(simulate.value ? { simulate: simulate.value } : {}),
        },
        retry: false,
      }),
    { watch: [apiQuery] },
  )

  watch(data, (value) => {
    if (value && simulate.value) simulate.value = undefined
  })

  // --- Производные данные ---------------------------------------------------
  const requests = computed<WorkflowRequest[]>(() =>
    data.value ? toWorkflowRequestList(data.value.items, dict.dictionaries.value) : [],
  )

  const stats = computed<KpiStat[]>(() => toKpiStats(data.value?.summary))

  const errorInfo = computed<ErrorMessage | null>(() => {
    if (!error.value) return null
    return toErrorMessage(
      errorStatusCode(error.value),
      errorFallbackMessage(error.value) ?? 'Сервис временно недоступен. Попробуйте ещё раз.',
    )
  })

  const total = computed(() => data.value?.total ?? 0)
  const totalPages = computed(() => data.value?.totalPages ?? 1)
  const pageSize = computed(() => data.value?.perPage ?? PAGE_SIZE)

  const hasActiveFilters = computed(
    () =>
      Boolean(urlSearch.value) ||
      urlStatus.value !== 'all' ||
      urlPriority.value !== 'all' ||
      urlAssignee.value !== 'all',
  )

  const isEmpty = computed(() => !pending.value && !errorInfo.value && total.value === 0)
  const isFilteredEmpty = computed(() => isEmpty.value && hasActiveFilters.value)

  const hasPartialData = computed(() => (data.value ? hasIncompleteRecords(data.value.items) : false))

  // --- Действия -------------------------------------------------------------
  function updateQuery(patch: Record<string, string | number | undefined | null>) {
    const next: Record<string, string> = {}
    for (const [key, value] of Object.entries(route.query)) {
      if (typeof value === 'string' && value !== '') next[key] = value
    }
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === null || value === '') delete next[key]
      else next[key] = String(value)
    }
    delete next.simulate
    router.replace({ query: next })
  }

  function setPage(target: number) {
    const max = totalPages.value
    const clamped = Math.min(Math.max(1, target), max)
    updateQuery({ page: clamped <= 1 ? undefined : clamped })
  }

  function resetFilters() {
    searchInput.value = ''
    updateQuery({
      q: undefined,
      status: undefined,
      priority: undefined,
      assignee: undefined,
      sort: undefined,
      page: undefined,
    })
  }

  function retry() {
    return refresh()
  }

  function simulateError(code: '429' | '500') {
    simulate.value = code
    return refresh()
  }

  return {
    filters,
    searchInput,
    requests,
    pending,
    error: errorInfo,
    rawError: error,
    fetchStatus,
    stats,
    page,
    pageSize,
    total,
    totalPages,
    isEmpty,
    isFilteredEmpty,
    hasActiveFilters,
    hasPartialData,
    dictionaries: dict.dictionaries,
    retry,
    setPage,
    resetFilters,
    simulateError,
  }
}

/**
 * Карточка заявки (GET /api/requests/:id) через useAsyncData.
 * Локальные действия (назначение, приоритет, комментарий) меняют
 * загруженную модель до появления мутаций API на следующем уровне.
 */
export function useRequestDetail(id: MaybeRefOrGetter<string | number>) {
  const dict = useRequestDictionaries()
  const idRef = computed(() => String(toValue(id)).replace(/^#/, '').trim())

  const simulate = ref<'429' | '500' | undefined>(undefined)

  const { data, pending, error, refresh, status: fetchStatus } = useAsyncData<RequestDetail>(
    () => `request-detail-${idRef.value}`,
    () =>
      $fetch<RequestDetail>(`/api/requests/${encodeURIComponent(idRef.value)}`, {
        query: simulate.value ? { simulate: simulate.value } : undefined,
        retry: false,
      }),
    { watch: [idRef] },
  )

  watch(data, (value) => {
    if (value && simulate.value) simulate.value = undefined
  })

  const request = ref<WorkflowRequest | null>(null)

  function rebuild(): void {
    request.value = data.value ? toWorkflowRequest(data.value, dict.dictionaries.value) : null
  }

  watch([data, dict.dictionaries], rebuild, { immediate: true })

  const errorInfo = computed<ErrorMessage | null>(() => {
    if (!error.value) return null
    return toErrorMessage(
      errorStatusCode(error.value),
      errorFallbackMessage(error.value) ?? 'Проверьте соединение и повторите загрузку.',
    )
  })

  function touch(target: WorkflowRequest): void {
    target.updatedAt = new Date().toISOString()
  }

  function addTimeline(target: WorkflowRequest, text: string): void {
    target.timeline.push({
      id: `${target.id}-t${target.timeline.length + 1}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      text,
    })
  }

  function assignExecutor(assignee: string | null): void {
    const target = request.value
    if (!target) return
    const previous = target.assignee
    if (previous === assignee) return
    target.assignee = assignee
    if (target.status === 'new' && assignee) {
      const oldStatus = target.status
      target.status = 'assigned'
      addTimeline(target, `Статус изменён: ${statusLabel(oldStatus)} → ${statusLabel(target.status)}`)
    }
    addTimeline(target, assignee ? `Исполнитель назначен: ${assignee}` : 'Исполнитель снят с заявки')
    touch(target)
  }

  function setPriority(priority: RequestPriority): void {
    const target = request.value
    if (!target || target.priority === priority) return
    const oldPriority = target.priority
    target.priority = priority
    addTimeline(target, `Приоритет изменён: ${priorityLabel(oldPriority)} → ${priorityLabel(priority)}`)
    touch(target)
  }

  function addComment(text: string, author: string): void {
    const target = request.value
    if (!target) return
    target.comments.push({
      id: `${target.id}-c${target.comments.length + 1}-${Date.now()}`,
      author,
      createdAt: new Date().toISOString(),
      text,
    })
    addTimeline(target, `Комментарий добавлен · ${author}`)
    touch(target)
  }

  function retry() {
    return refresh()
  }

  function simulateError(code: '429' | '500') {
    simulate.value = code
    return refresh()
  }

  return {
    request,
    pending,
    error: errorInfo,
    rawError: error,
    fetchStatus,
    dictionaries: dict.dictionaries,
    assignExecutor,
    setPriority,
    addComment,
    retry,
    simulateError,
  }
}

/** Обзор для дашборда: последние 3 заявки + сводка KPI. */
export function useRequestOverview() {
  const dict = useRequestDictionaries()

  const { data, pending, error, refresh } = useAsyncData<RequestsResponse>(
    'requests-overview',
    () =>
      $fetch<RequestsResponse>('/api/requests', {
        query: { page: 1, perPage: 3, sortBy: 'createdAt', sortOrder: 'desc' },
        retry: false,
      }),
  )

  const requests = computed<WorkflowRequest[]>(() =>
    data.value ? toWorkflowRequestList(data.value.items, dict.dictionaries.value) : [],
  )

  const stats = computed<KpiStat[]>(() => toKpiStats(data.value?.summary))

  const errorInfo = computed<ErrorMessage | null>(() => {
    if (!error.value) return null
    return toErrorMessage(
      errorStatusCode(error.value),
      errorFallbackMessage(error.value) ?? 'Сервис временно недоступен. Попробуйте ещё раз.',
    )
  })

  return {
    requests,
    pending,
    error: errorInfo,
    stats,
    retry: () => refresh(),
  }
}