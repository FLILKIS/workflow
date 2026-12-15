import type {
  Category,
  Customer,
  RequestDetail,
  RequestItem,
  RequestsSummary,
  User,
} from '~/types/api'
import type { KpiStat, RequestComment, RequestPriority, RequestStatus, TimelineEntry, WorkflowRequest } from '~/types/request'

// ---------------------------------------------------------------------------
// Единая точка преобразования ответов API в UI-модели приложения.
// Компоненты и страницы не занимаются маппингом напрямую.
// ---------------------------------------------------------------------------

export interface Dictionaries {
  categories: Category[]
  customers: Customer[]
  users: User[]
}

function findById<T extends { id: number }>(list: T[], id: number | undefined): T | undefined {
  if (id === undefined || id === null) return undefined
  return list.find((item) => item.id === id)
}

function isRequestDetail(item: RequestItem | RequestDetail): item is RequestDetail {
  return 'comments' in item || 'history' in item || 'description' in item
}

/**
 * Преобразование заявки из API в модель WorkflowRequest, которую используют
 * компоненты. Устойчиво к отсутствующим необязательным полям:
 * title → «Без названия», клиент → «Клиент не указан», исполнитель → null.
 */
export function toWorkflowRequest(item: RequestItem | RequestDetail, dict: Dictionaries): WorkflowRequest {
  const detail = isRequestDetail(item) ? item : undefined

  const customer = detail?.customer ?? findById(dict.customers, item.customerId)
  const category = detail?.category ?? findById(dict.categories, item.categoryId)
  const assignee = detail?.assignee ?? findById(dict.users, item.assigneeId)

  const title = (item.title ?? '').trim()
  const timeline: TimelineEntry[] = (detail?.history ?? []).map((entry) => ({
    id: String(entry.id),
    createdAt: entry.createdAt,
    text: entry.text,
  }))
  const comments: RequestComment[] = (detail?.comments ?? []).map((comment) => ({
    id: String(comment.id),
    author: comment.authorName,
    createdAt: comment.createdAt,
    text: comment.text,
  }))

  return {
    id: String(item.id),
    title: title || 'Без названия',
    description: detail?.description?.trim() || 'Описание не предоставлено.',
    status: item.status as RequestStatus,
    priority: item.priority as RequestPriority,
    client: customer?.name ?? 'Клиент не указан',
    category: category?.name ?? 'Без категории',
    assignee: assignee ? (assignee.shortName ?? assignee.name) : null,
    createdBy: detail?.author?.name ?? '—',
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    dueDate: detail?.deadlineAt,
    timeline,
    comments,
  }
}

/** Преобразование списка заявок через общую функцию. */
export function toWorkflowRequestList(items: RequestItem[], dict: Dictionaries): WorkflowRequest[] {
  return items.map((item) => toWorkflowRequest(item, dict))
}

/** Есть ли в списке записи с отсутствующими необязательными полями. */
export function hasIncompleteRecords(items: RequestItem[]): boolean {
  return items.some((item) => !item.title?.trim() || item.customerId === undefined)
}

/** Сводка API → KPI-карточки дашборда. */
export function toKpiStats(summary: RequestsSummary | undefined): KpiStat[] {
  return [
    {
      key: 'new',
      label: 'Новые заявки',
      value: summary ? summary.new : '—',
      caption: 'Ожидают назначения',
    },
    {
      key: 'in_progress',
      label: 'В работе',
      value: summary ? summary.inProgress : '—',
      caption: 'Назначены исполнителям',
    },
    {
      key: 'waiting',
      label: 'Ожидают ответа',
      value: summary ? summary.waiting : '—',
      caption: 'Нужна информация',
    },
    {
      key: 'resolved',
      label: 'Решены',
      value: summary ? summary.resolved : '—',
      caption: 'За эту неделю',
    },
  ]
}

/** Понятное сообщение об ошибке API с признаком возможности повтора. */
export interface ErrorMessage {
  title: string
  detail: string
  retriable: boolean
}

export function toErrorMessage(statusCode: number | undefined, fallback: string): ErrorMessage {
  switch (statusCode) {
    case 404:
      return {
        title: 'Заявка не найдена',
        detail: 'Возможно, заявка удалена или ссылка устарела. Проверьте номер заявки.',
        retriable: false,
      }
    case 429:
      return {
        title: 'Слишком много запросов (429)',
        detail: 'Вы отправляете запросы слишком часто. Подождите немного и повторите загрузку.',
        retriable: true,
      }
    case 500:
      return {
        title: 'Ошибка сервера (500)',
        detail: 'Сервис временно недоступен. Попробуйте ещё раз.',
        retriable: true,
      }
    case 502:
    case 503:
    case 504:
      return {
        title: 'Сервис временно недоступен',
        detail: 'Сервер не ответил. Попробуйте ещё раз.',
        retriable: true,
      }
    default:
      return {
        title: 'Не удалось загрузить данные',
        detail: fallback || 'Сервис временно недоступен. Попробуйте ещё раз.',
        retriable: false,
      }
  }
}