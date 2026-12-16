import type { MockFailureCode, RequestsListResponse } from '#shared/types/api'
import type { KpiStat, WorkflowRequest } from '~/types/request'
import type { ApiErrorInfo } from '~/utils/api-errors'
import { errorPanelText, parseApiError } from '~/utils/api-errors'
import { mapRequestList, mapStats } from '~/utils/api-mappers'

/** Данные страницы «Обзор»: последние 3 заявки и показатели из GET /api/requests. */
export function useDashboard() {
  const route = useRoute()
  const {
    reference,
    pending: referencePending,
    error: referenceError,
    refresh: refreshReference,
  } = useReferenceData()

  const transientFailure = ref<MockFailureCode | null>(
    route.query.fail === '429' || route.query.fail === '500' ? route.query.fail : null,
  )

  async function fetchDashboard(): Promise<RequestsListResponse> {
    const headers: Record<string, string> = {}
    const failure = transientFailure.value
    if (failure) headers['X-Mock-Fail'] = failure
    try {
      return await $fetch<RequestsListResponse>('/api/requests', {
        query: { sort: 'new', page: 1, limit: 3 },
        headers,
      })
    } finally {
      if (failure) transientFailure.value = null
    }
  }

  const { data, pending, error, refresh } = useAsyncData<RequestsListResponse>(
    'wf-dashboard',
    fetchDashboard,
  )

  const recent = computed<WorkflowRequest[]>(() =>
    data.value ? mapRequestList(data.value.items, reference.value) : [],
  )
  const stats = computed<KpiStat[]>(() => mapStats(data.value?.meta.stats))

  const loading = computed(
    () => (pending.value && !error.value) || (referencePending.value && !referenceError.value),
  )

  const errorInfo = computed<ApiErrorInfo | null>(() => {
    const source = error.value ?? referenceError.value
    return source ? parseApiError(source) : null
  })

  const errorText = computed(() => (errorInfo.value ? errorPanelText(errorInfo.value, 'заявки') : null))

  async function retry(): Promise<void> {
    const tasks: Promise<unknown>[] = []
    if (error.value) tasks.push(refresh())
    if (referenceError.value) tasks.push(refreshReference())
    if (tasks.length === 0) tasks.push(refresh())
    await Promise.all(tasks)
  }

  onMounted(() => {
    if (data.value) void refresh()
  })

  return { recent, stats, loading, errorInfo, errorText, retry }
}
