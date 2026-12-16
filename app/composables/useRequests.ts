import type {
  CreateRequestInput,
  MockFailureCode,
  RequestDetailDto,
  RequestDetailResponse,
  RequestsListMetaDto,
  RequestsListResponse,
} from '#shared/types/api'
import type { KpiStat, RequestFilterState, RequestPriority, WorkflowRequest } from '~/types/request'
import type { ApiErrorInfo } from '~/utils/api-errors'
import { errorPanelText, parseApiError } from '~/utils/api-errors'
import { mapRequest, mapRequestList, mapStats, totalFromStats } from '~/utils/api-mappers'
import {
  DEFAULT_FILTERS,
  PAGE_SIZE,
  buildApiQuery,
  hasActiveFilters,
  isCanonicalQuery,
  parseListQuery,
  serializeListQuery,
} from '~/utils/request-query'

export interface SelectOption {
  value: string
  label: string
}

export interface CreateRequestFormPayload {
  title: string
  customerId: string
  priority: RequestPriority
  description: string
}

/**
 * Состояние страницы списка заявок:
 * - фильтры, поиск (с debounce), сортировка и страница синхронизированы с URL;
 * - данные грузятся через useAsyncData → GET /api/requests;
 * - справочники — через useReferenceData (GET /api/users, /api/customers, /api/categories);
 * - ошибки 429/500 превращаются в понятные сообщения с возможностью повтора.
 */
export function useRequests() {
  const route = useRoute()
  const router = useRouter()
  const { user } = useAuth()
  const {
    reference,
    pending: referencePending,
    error: referenceError,
    refresh: refreshReference,
  } = useReferenceData()

  // ---------- URL ⇄ фильтры ----------
  const routeState = computed(() => parseListQuery(route.query as Record<string, unknown>))
  const routeFilters = computed<RequestFilterState>(() => routeState.value.filters)
  const page = computed(() => routeState.value.page)

  // Поля формы: поиск меняется сразу, URL — после debounce; селекты применяются сразу.
  const filters = reactive<RequestFilterState>({ ...routeFilters.value })

  // Ключи query, которые мы сами записали в URL: их «эхо» не должно перетирать ввод пользователя.
  const ownKeys: string[] = []

  function queryKey(f: RequestFilterState, p: number): string {
    return JSON.stringify(serializeListQuery(f, p))
  }

  function navigate(nextFilters: RequestFilterState, nextPage: number, mode: 'replace' | 'push' = 'replace'): void {
    const currentKey = queryKey(routeFilters.value, page.value)
    const nextQuery = serializeListQuery(nextFilters, nextPage)
    const nextKey = JSON.stringify(nextQuery)
    if (nextKey === currentKey || ownKeys.includes(nextKey)) return
    ownKeys.push(nextKey)
    if (ownKeys.length > 12) ownKeys.shift()
    void router[mode]({ query: nextQuery })
  }

  function applyFilterPatch(patch: Partial<RequestFilterState>): void {
    navigate({ ...routeFilters.value, ...patch }, 1, 'replace')
  }

  // Внешнее изменение URL (назад/вперёд, прямой переход по ссылке): синхронизируем форму.
  watch(
    () => route.fullPath,
    () => {
      const key = queryKey(routeFilters.value, page.value)
      const ownIndex = ownKeys.indexOf(key)
      if (ownIndex !== -1) {
        ownKeys.splice(ownIndex, 1)
        return
      }
      Object.assign(filters, routeFilters.value)
    },
  )

  // Debounce поиска: запрос уходит только после паузы в наборе.
  const searchInput = toRef(filters, 'search')
  const debouncedSearch = useDebounce(searchInput, 350)

  watch(debouncedSearch, (value) => {
    const normalized = value.trim()
    if (normalized === routeFilters.value.search) return
    applyFilterPatch({ search: normalized })
  })

  // Селекты фильтров применяются сразу.
  watch(
    () => [filters.status, filters.priority, filters.assignee, filters.sort] as const,
    ([status, priority, assignee, sort]) => {
      const current = routeFilters.value
      if (
        status === current.status &&
        priority === current.priority &&
        assignee === current.assignee &&
        sort === current.sort
      ) {
        return
      }
      applyFilterPatch({ status, priority, assignee, sort })
    },
  )

  function onFiltersUpdate(next: RequestFilterState): void {
    if (next.search !== filters.search) filters.search = next.search
    if (next.status !== filters.status) filters.status = next.status
    if (next.priority !== filters.priority) filters.priority = next.priority
    if (next.assignee !== filters.assignee) filters.assignee = next.assignee
    if (next.sort !== filters.sort) filters.sort = next.sort
  }

  function clearSearch(): void {
    filters.search = ''
    if (routeFilters.value.search === '') return
    applyFilterPatch({ search: '' })
  }

  function resetFilters(): void {
    Object.assign(filters, DEFAULT_FILTERS)
    navigate({ ...DEFAULT_FILTERS }, 1, 'replace')
  }

  function setPage(next: number): void {
    const max = meta.value?.totalPages && meta.value.totalPages >= 1 ? meta.value.totalPages : 1
    const safe = Math.min(Math.max(1, next), max)
    navigate(routeFilters.value, safe, 'push')
  }

  // ---------- Загрузка данных ----------
  const transientFailure = ref<MockFailureCode | null>(null)

  async function fetchList(): Promise<RequestsListResponse> {
    const headers: Record<string, string> = {}
    const failure = transientFailure.value
    if (failure) headers['X-Mock-Fail'] = failure
    try {
      return await $fetch<RequestsListResponse>('/api/requests', {
        query: buildApiQuery(routeFilters.value, page.value, PAGE_SIZE),
        headers,
      })
    } finally {
      if (failure) transientFailure.value = null
    }
  }

  const apiQueryKey = computed(() =>
    JSON.stringify(buildApiQuery(routeFilters.value, page.value, PAGE_SIZE)),
  )

  const { data, pending, error, refresh } = useAsyncData<RequestsListResponse>('requests-list', fetchList, {
    watch: [apiQueryKey],
  })

  const list = computed<WorkflowRequest[]>(() =>
    data.value ? mapRequestList(data.value.items, reference.value) : [],
  )
  const meta = computed<RequestsListMetaDto | null>(() => data.value?.meta ?? null)
  const total = computed(() => (typeof meta.value?.total === 'number' ? meta.value.total : 0))
  const totalAll = computed(() => totalFromStats(meta.value?.stats))
  const totalPages = computed(() =>
    typeof meta.value?.totalPages === 'number' && meta.value.totalPages >= 1 ? meta.value.totalPages : 1,
  )
  const stats = computed<KpiStat[]>(() => mapStats(meta.value?.stats))

  const loading = computed(
    () => (pending.value && !error.value) || (referencePending.value && !referenceError.value),
  )

  const errorInfo = computed<ApiErrorInfo | null>(() => {
    const source = error.value ?? referenceError.value
    return source ? parseApiError(source) : null
  })

  const errorText = computed(() => (errorInfo.value ? errorPanelText(errorInfo.value, 'заявки') : null))

  const activeSearch = computed(() => routeFilters.value.search)
  const hasFilters = computed(() => hasActiveFilters(routeFilters.value))

  // API нормализует страницу (например, page=99 → последняя доступная) — приводим URL к ней.
  watch(meta, (value) => {
    if (value && typeof value.page === 'number' && value.page !== page.value) {
      navigate(routeFilters.value, value.page, 'replace')
    }
  })

  // ---------- Дополнительные элементы интерфейса ----------
  const incompleteDismissed = ref(false)
  const hasIncomplete = computed(() => list.value.some((item) => item.incomplete))
  const showIncompleteNotice = computed(
    () =>
      !loading.value &&
      !errorInfo.value &&
      hasIncomplete.value &&
      !incompleteDismissed.value &&
      !activeSearch.value,
  )

  function dismissIncomplete(): void {
    incompleteDismissed.value = true
  }

  const assigneeOptions = computed<SelectOption[]>(() =>
    reference.value.users.map((item) => ({ value: item.id, label: item.shortName })),
  )

  const customerOptions = computed<SelectOption[]>(() =>
    reference.value.customers.map((item) => ({ value: item.id, label: item.name })),
  )

  // ---------- Повтор запроса и имитация временных сбоев ----------
  async function retry(): Promise<void> {
    const tasks: Promise<unknown>[] = []
    if (error.value) tasks.push(refresh())
    if (referenceError.value) tasks.push(refreshReference())
    if (tasks.length === 0) tasks.push(refresh())
    await Promise.all(tasks)
  }

  /** Следующий GET /api/requests завершится ошибкой 429 или 500 — для проверки повторной загрузки. */
  async function simulateFailure(code: MockFailureCode): Promise<void> {
    transientFailure.value = code
    await refresh()
  }

  // ---------- Создание заявки ----------
  async function createRequest(payload: CreateRequestFormPayload): Promise<WorkflowRequest> {
    const body: CreateRequestInput = {
      title: payload.title,
      customerId: payload.customerId || null,
      priority: payload.priority,
      description: payload.description || undefined,
      author: user.value.name,
    }
    const response = await $fetch<RequestDetailResponse>('/api/requests', { method: 'POST', body })
    void refreshNuxtData(['requests-list', 'wf-dashboard'])
    return mapRequest(response.item as RequestDetailDto, reference.value)
  }

  onMounted(() => {
    // Приводим URL к каноническому виду: убираем неизвестные/некорректные параметры и значения по умолчанию.
    const normalized = serializeListQuery(routeFilters.value, page.value)
    if (!isCanonicalQuery(route.query as Record<string, unknown>, normalized)) {
      const key = JSON.stringify(normalized)
      if (!ownKeys.includes(key)) {
        ownKeys.push(key)
        if (ownKeys.length > 12) ownKeys.shift()
        void router.replace({ query: normalized })
      }
    }
    if (data.value) void refresh()
  })

  return {
    filters,
    page,
    list,
    meta,
    total,
    totalAll,
    totalPages,
    stats,
    loading,
    errorInfo,
    errorText,
    activeSearch,
    hasFilters,
    showIncompleteNotice,
    assigneeOptions,
    customerOptions,
    pending,
    onFiltersUpdate,
    clearSearch,
    resetFilters,
    setPage,
    retry,
    simulateFailure,
    createRequest,
    dismissIncomplete,
  }
}
