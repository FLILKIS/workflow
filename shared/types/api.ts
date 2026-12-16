export const API_STATUSES = ['new', 'assigned', 'in_progress', 'waiting', 'escalated', 'resolved', 'closed'] as const
export type ApiRequestStatus = (typeof API_STATUSES)[number]

export const API_PRIORITIES = ['critical', 'high', 'normal', 'low'] as const
export type ApiRequestPriority = (typeof API_PRIORITIES)[number]

export const API_SORTS = ['new', 'old', 'priority', 'title'] as const
export type ApiSort = (typeof API_SORTS)[number]

export interface UserDto {
  id: string
  name?: string | null
  shortName?: string | null
  role?: string | null
}

export interface CustomerDto {
  id: string
  name?: string | null
}

export interface CategoryDto {
  id: string
  name?: string | null
}

export interface CommentDto {
  id: string
  author?: string | null
  createdAt?: string | null
  text?: string | null
}

export interface TimelineDto {
  id: string
  createdAt?: string | null
  text?: string | null
}

/**
 * Элемент списка заявок. Обязательные поля — только id и createdAt
 * (createdAt может отсутствовать в некорректных записях и обрабатывается маппером).
 * Остальные поля необязательные: часть записей может приходить без названия,
 * клиента, категории, приоритета или срока.
 */
export interface RequestListItemDto {
  id: string
  title?: string | null
  status?: ApiRequestStatus | null
  priority?: ApiRequestPriority | null
  customerId?: string | null
  assigneeId?: string | null
  categoryId?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  dueDate?: string | null
}

export interface RequestDetailDto extends RequestListItemDto {
  description?: string | null
  createdBy?: string | null
  comments?: CommentDto[] | null
  timeline?: TimelineDto[] | null
}

export interface RequestStatsDto {
  new: number
  inProgress: number
  waiting: number
  resolved: number
}

export interface RequestsListMetaDto {
  page: number
  limit: number
  total: number
  totalPages: number
  stats: RequestStatsDto
  incompleteCount: number
}

export interface RequestsListResponse {
  items: RequestListItemDto[]
  meta: RequestsListMetaDto
}

export interface RequestDetailResponse {
  item: RequestDetailDto
}

export interface UsersResponse {
  items: UserDto[]
}

export interface CustomersResponse {
  items: CustomerDto[]
}

export interface CategoriesResponse {
  items: CategoryDto[]
}

export interface ApiErrorDto {
  statusCode: number
  code: string
  message: string
  retryAfterSeconds?: number
}

export interface CreateRequestInput {
  title: string
  customerId?: string | null
  priority?: ApiRequestPriority | null
  description?: string | null
  author?: string | null
}

export interface UpdateRequestInput {
  assigneeId?: string | null
  priority?: ApiRequestPriority | null
}

export interface AddCommentInput {
  text: string
  author?: string | null
}

/** «Сбой» следующего GET-запроса для проверки обработки 429/500 на клиенте. */
export type MockFailureCode = '429' | '500'
