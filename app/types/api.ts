// Модели данных API. Никаких `any` в ответах API.

/** Статус заявки (как в UI: Новая / Назначена / Ожидание / В работе / Эскалирована / Решена / Закрыта) */
export type ApiRequestStatus = 'new' | 'assigned' | 'waiting' | 'in_progress' | 'escalated' | 'resolved' | 'closed'

/** Приоритет заявки (Низкий / Обычный / Высокий / Критический) */
export type ApiRequestPriority = 'low' | 'normal' | 'high' | 'critical'

/** Пользователь системы (исполнитель/автор) */
export interface User {
  id: number
  name: string
  shortName: string
  email: string
  role?: string
  avatarUrl?: string
}

/** Клиент, от которого пришла заявка */
export interface Customer {
  id: number
  name: string
  company?: string
  phone?: string
  email?: string
}

/** Категория заявки */
export interface Category {
  id: number
  name: string
  color?: string
}

/** Комментарий к заявке */
export interface ApiRequestComment {
  id: number
  authorName: string
  createdAt: string
  text: string
}

/** Событие истории заявки */
export interface RequestHistoryEntry {
  id: number
  createdAt: string
  text: string
}

/** Заявка — представление для списка */
export interface RequestItem {
  id: number
  number: string
  /** Название может отсутствовать в отдельных записях — UI обязан это пережить */
  title?: string
  status: ApiRequestStatus
  priority: ApiRequestPriority
  createdAt: string
  updatedAt: string
  categoryId: number
  /** Клиент может отсутствовать в отдельных записях */
  customerId?: number
  assigneeId?: number
}

/** Полная модель заявки для карточки */
export interface RequestDetail extends RequestItem {
  description?: string
  category?: Category | null
  customer?: Customer | null
  assignee?: User | null
  author?: User | null
  deadlineAt?: string
  comments?: ApiRequestComment[]
  history?: RequestHistoryEntry[]
}

/** Сводка по всем заявкам (без учёта фильтров) для KPI-карточек */
export interface RequestsSummary {
  total: number
  new: number
  inProgress: number
  waiting: number
  resolved: number
}

/** Ответ списка заявок с пагинацией */
export interface RequestsResponse {
  items: RequestItem[]
  total: number
  page: number
  perPage: number
  totalPages: number
  summary: RequestsSummary
}

export interface UsersResponse {
  items: User[]
}
export interface CustomersResponse {
  items: Customer[]
}
export interface CategoriesResponse {
  items: Category[]
}

/** Фильтр по назначению */
export type AssignmentFilter = 'all' | 'assigned' | 'unassigned'

/** Параметры запроса списка заявок (мапятся в query-параметры URL) */
export interface RequestsQuery {
  q?: string
  status?: ApiRequestStatus
  priority?: ApiRequestPriority
  assignment?: AssignmentFilter
  page?: number
  perPage?: number
  sortBy?: 'createdAt' | 'updatedAt' | 'number' | 'title' | 'priority'
  sortOrder?: 'asc' | 'desc'
}