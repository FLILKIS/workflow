import type {
  AddCommentInput,
  MockFailureCode,
  RequestDetailResponse,
  UpdateRequestInput,
} from '#shared/types/api'
import type { RequestPriority, WorkflowRequest } from '~/types/request'
import type { ApiErrorInfo } from '~/utils/api-errors'
import { errorPanelText, parseApiError } from '~/utils/api-errors'
import { mapRequest } from '~/utils/api-mappers'

export interface AssignOption {
  value: string
  label: string
  hint?: string
}

/**
 * Страница заявки: useAsyncData → GET /api/requests/:id (+ справочники для имён),
 * изменения — через PATCH/POST с обновлением кэша списка и обзора.
 */
export function useRequestDetail() {
  const route = useRoute()
  const { user } = useAuth()
  const {
    reference,
    pending: referencePending,
    error: referenceError,
    refresh: refreshReference,
  } = useReferenceData()

  const id = computed(() => {
    const raw = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
    return decodeURIComponent(String(raw ?? '')).replace(/^#/, '').trim()
  })

  // ?fail=500|429 — однократный сбой первого запроса (для проверки состояния ошибки).
  const transientFailure = ref<MockFailureCode | null>(
    route.query.fail === '429' || route.query.fail === '500' ? route.query.fail : null,
  )

  async function fetchDetail(): Promise<RequestDetailResponse> {
    const headers: Record<string, string> = {}
    const failure = transientFailure.value
    if (failure) headers['X-Mock-Fail'] = failure
    try {
      return await $fetch<RequestDetailResponse>(`/api/requests/${encodeURIComponent(id.value)}`, { headers })
    } finally {
      if (failure) transientFailure.value = null
    }
  }

  const { data, pending, error, refresh } = useAsyncData<RequestDetailResponse>(
    () => `wf-request-${id.value}`,
    fetchDetail,
    { watch: [id] },
  )

  const request = computed<WorkflowRequest | null>(() =>
    data.value?.item ? mapRequest(data.value.item, reference.value) : null,
  )

  const loading = computed(
    () => (pending.value && !error.value) || (referencePending.value && !referenceError.value),
  )

  const errorInfo = computed<ApiErrorInfo | null>(() => {
    const source = error.value ?? referenceError.value
    return source ? parseApiError(source) : null
  })

  const notFound = computed(() => errorInfo.value?.kind === 'not-found')
  const errorText = computed(() => (errorInfo.value ? errorPanelText(errorInfo.value, 'заявку') : null))

  async function retry(): Promise<void> {
    const tasks: Promise<unknown>[] = []
    if (error.value) tasks.push(refresh())
    if (referenceError.value) tasks.push(refreshReference())
    if (tasks.length === 0) tasks.push(refresh())
    await Promise.all(tasks)
  }

  // ---------- Изменения ----------
  const saving = ref(false)
  const actionError = ref<string | null>(null)
  const commentError = ref<string | null>(null)

  function applyUpdated(response: RequestDetailResponse): void {
    data.value = { item: response.item }
    void refreshNuxtData(['requests-list', 'wf-dashboard'])
  }

  async function patchRequest(payload: UpdateRequestInput): Promise<boolean> {
    actionError.value = null
    saving.value = true
    try {
      const response = await $fetch<RequestDetailResponse>(`/api/requests/${encodeURIComponent(id.value)}`, {
        method: 'PATCH',
        body: payload,
      })
      applyUpdated(response)
      return true
    } catch (caught) {
      const info = parseApiError(caught)
      actionError.value = `${info.title}: ${info.message}`
      return false
    } finally {
      saving.value = false
    }
  }

  function assignExecutor(assigneeId: string | null): Promise<boolean> {
    return patchRequest({ assigneeId })
  }

  function setPriority(priority: RequestPriority): Promise<boolean> {
    return patchRequest({ priority })
  }

  async function addComment(text: string): Promise<boolean> {
    commentError.value = null
    saving.value = true
    try {
      const body: AddCommentInput = { text, author: user.value.name }
      const response = await $fetch<RequestDetailResponse>(
        `/api/requests/${encodeURIComponent(id.value)}/comments`,
        { method: 'POST', body },
      )
      applyUpdated(response)
      return true
    } catch (caught) {
      const info = parseApiError(caught)
      commentError.value = `${info.title}: ${info.message}`
      return false
    } finally {
      saving.value = false
    }
  }

  // ---------- Опции для селектов и модального окна ----------
  const assigneeSelectOptions = computed(() => {
    const options: { value: string; label: string }[] = [
      { value: '', label: 'Не назначен' },
      ...reference.value.users.map((item) => ({ value: item.id, label: item.shortName })),
    ]
    const currentId = request.value?.assigneeId
    if (currentId && !options.some((option) => option.value === currentId)) {
      options.push({ value: currentId, label: request.value?.assignee ?? 'Неизвестный исполнитель' })
    }
    return options
  })

  const assignModalOptions = computed<AssignOption[]>(() => [
    { value: '', label: 'Не назначен', hint: 'Заявка останется в очереди' },
    ...reference.value.users.map((item) => ({ value: item.id, label: item.shortName, hint: item.name })),
  ])

  return {
    id,
    request,
    loading,
    errorInfo,
    errorText,
    notFound,
    saving,
    actionError,
    commentError,
    assigneeSelectOptions,
    assignModalOptions,
    retry,
    assignExecutor,
    setPriority,
    addComment,
  }
}
