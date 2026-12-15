import type {
  DataScenario,
  KpiStat,
  RequestPriority,
  RequestStatus,
  WorkflowRequest,
} from '~/types/request'
import { MOCK_REQUESTS } from '~/data/requests'
import { priorityLabel, statusLabel } from '~/utils/request-meta'

function cloneMock(): WorkflowRequest[] {
  return JSON.parse(JSON.stringify(MOCK_REQUESTS)) as WorkflowRequest[]
}

function normalizeId(id: string | number): string {
  return decodeURIComponent(String(id)).replace(/^#/, '').trim()
}

export interface NewRequestPayload {
  title: string
  client: string
  priority: RequestPriority
  description?: string
  author: string
}

let loadTimer: ReturnType<typeof setTimeout> | null = null

export function useRequests() {
  const requests = useState<WorkflowRequest[]>('wf-requests', () => [])
  const pending = useState<boolean>('wf-pending', () => false)
  const error = useState<string | null>('wf-error', () => null)
  const loaded = useState<boolean>('wf-loaded', () => false)
  const scenario = useState<DataScenario>('wf-scenario', () => 'ready')

  function load(): void {
    if (loadTimer) {
      clearTimeout(loadTimer)
      loadTimer = null
    }
    pending.value = true
    error.value = null

    if (scenario.value === 'loading') {
      return
    }

    loadTimer = setTimeout(() => {
      loadTimer = null
      pending.value = false

      if (scenario.value === 'error') {
        error.value = 'Сервис временно недоступен'
        return
      }

      if (scenario.value === 'empty') {
        requests.value = []
        loaded.value = true
        return
      }

      if (!loaded.value || requests.value.length === 0) {
        requests.value = cloneMock()
      }
      loaded.value = true
    }, 650)
  }

  function getRequest(id: string | number): WorkflowRequest | undefined {
    const key = normalizeId(id)
    return requests.value.find((item) => item.id === key)
  }

  function touch(request: WorkflowRequest): void {
    request.updatedAt = new Date().toISOString()
  }

  function addTimeline(request: WorkflowRequest, text: string): void {
    request.timeline.push({
      id: `${request.id}-t${request.timeline.length + 1}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      text,
    })
  }

  function assignExecutor(id: string, assignee: string | null): void {
    const request = getRequest(id)
    if (!request) return
    const previous = request.assignee
    if (previous === assignee) return
    request.assignee = assignee
    if (request.status === 'new' && assignee) {
      const oldStatus = request.status
      request.status = 'assigned'
      addTimeline(request, `Статус изменён: ${statusLabel(oldStatus)} → ${statusLabel(request.status)}`)
    }
    const text = assignee
      ? `Исполнитель назначен: ${assignee}`
      : 'Исполнитель снят с заявки'
    addTimeline(request, text)
    touch(request)
  }

  function setPriority(id: string, priority: RequestPriority): void {
    const request = getRequest(id)
    if (!request || request.priority === priority) return
    const oldPriority = request.priority
    request.priority = priority
    addTimeline(request, `Приоритет изменён: ${priorityLabel(oldPriority)} → ${priorityLabel(priority)}`)
    touch(request)
  }

  function addComment(id: string, text: string, author: string): void {
    const request = getRequest(id)
    if (!request) return
    request.comments.push({
      id: `${request.id}-c${request.comments.length + 1}-${Date.now()}`,
      author,
      createdAt: new Date().toISOString(),
      text,
    })
    addTimeline(request, `Комментарий добавлен · ${author}`)
    touch(request)
  }

  function addRequest(payload: NewRequestPayload): WorkflowRequest | null {
    const title = payload.title.trim()
    if (!title) return null

    const maxId = requests.value.reduce((max, item) => Math.max(max, Number.parseInt(item.id, 10) || 0), 1000)
    const now = new Date()
    const due = new Date(now)
    due.setDate(due.getDate() + 2)

    const created: WorkflowRequest = {
      id: String(maxId + 1),
      title,
      description: payload.description?.trim() || 'Описание не указано.',
      status: 'new',
      priority: payload.priority,
      client: payload.client,
      category: 'Обращение',
      assignee: null,
      createdBy: payload.author,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      dueDate: due.toISOString(),
      timeline: [
        {
          id: `t-${Date.now()}`,
          createdAt: now.toISOString(),
          text: `Заявка создана · ${payload.author}`,
        },
      ],
      comments: [],
    }
    created.timeline[0]!.id = `${created.id}-t1`

    requests.value.unshift(created)
    if (scenario.value === 'empty' || scenario.value === 'error') {
      scenario.value = 'ready'
    }
    loaded.value = true
    return created
  }

  function resetToReady(): void {
    scenario.value = 'ready'
    error.value = null
    if (!loaded.value || requests.value.length === 0) {
      requests.value = cloneMock()
      loaded.value = true
    }
  }

  function countBy(...statuses: RequestStatus[]): number {
    return requests.value.filter((item) => statuses.includes(item.status)).length
  }

  const stats = computed<KpiStat[]>(() => {
    const showDash = pending.value && requests.value.length === 0
    return [
      {
        key: 'new',
        label: 'Новые заявки',
        value: showDash ? '—' : countBy('new'),
        caption: 'Ожидают назначения',
      },
      {
        key: 'in_progress',
        label: 'В работе',
        value: showDash ? '—' : countBy('assigned', 'in_progress'),
        caption: 'Назначены исполнителям',
      },
      {
        key: 'waiting',
        label: 'Ожидают ответа',
        value: showDash ? '—' : countBy('waiting', 'escalated'),
        caption: 'Нужна информация',
      },
      {
        key: 'resolved',
        label: 'Решены',
        value: showDash ? '—' : countBy('resolved', 'closed'),
        caption: 'За эту неделю',
      },
    ]
  })

  return {
    requests,
    pending,
    error,
    loaded,
    scenario,
    stats,
    load,
    getRequest,
    assignExecutor,
    setPriority,
    addComment,
    addRequest,
    resetToReady,
  }
}
