import type {
  CategoriesResponse,
  CategoryDto,
  CustomersResponse,
  CustomerDto,
  RequestDetailDto,
  RequestListItemDto,
  RequestStatsDto,
  UsersResponse,
  UserDto,
} from '#shared/types/api'
import type {
  KpiStat,
  RequestComment,
  RequestPriority,
  RequestStatus,
  TimelineEntry,
  WorkflowRequest,
} from '~/types/request'
import {
  DEFAULT_REQUEST_PRIORITY,
  DEFAULT_REQUEST_STATUS,
  isRequestPriority,
  isRequestStatus,
} from '~/utils/request-meta'

export interface UserRef {
  id: string
  name: string
  shortName: string
  role: string
}

export interface CustomerRef {
  id: string
  name: string
}

export interface CategoryRef {
  id: string
  name: string
}

export interface ReferenceData {
  users: UserRef[]
  customers: CustomerRef[]
  categories: CategoryRef[]
  userMap: Map<string, UserRef>
  customerMap: Map<string, CustomerRef>
  categoryMap: Map<string, CategoryRef>
}

export const EMPTY_REFERENCE: ReferenceData = {
  users: [],
  customers: [],
  categories: [],
  userMap: new Map(),
  customerMap: new Map(),
  categoryMap: new Map(),
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const time = Date.parse(value)
  return Number.isNaN(time) ? null : new Date(time).toISOString()
}

function normalizeArray<T>(value: T[] | null | undefined): T[] {
  return Array.isArray(value) ? value.filter((item) => isRecord(item)) : []
}

export function mapUser(dto: UserDto): UserRef | null {
  if (!isRecord(dto)) return null
  const id = cleanText(dto.id)
  if (!id) return null
  const name = cleanText(dto.name) || cleanText(dto.shortName) || 'Без имени'
  const shortName = cleanText(dto.shortName) || name.split(/\s+/).slice(0, 2).join(' ')
  return { id, name, shortName, role: cleanText(dto.role) || 'Сотрудник' }
}

export function mapCustomer(dto: CustomerDto): CustomerRef | null {
  if (!isRecord(dto)) return null
  const id = cleanText(dto.id)
  if (!id) return null
  return { id, name: cleanText(dto.name) || 'Клиент без названия' }
}

export function mapCategory(dto: CategoryDto): CategoryRef | null {
  if (!isRecord(dto)) return null
  const id = cleanText(dto.id)
  if (!id) return null
  return { id, name: cleanText(dto.name) || 'Категория без названия' }
}

/** Преобразует ответы /api/users, /api/customers, /api/categories в справочники для маппинга заявок. */
export function mapReferenceData(
  users: UsersResponse | null | undefined,
  customers: CustomersResponse | null | undefined,
  categories: CategoriesResponse | null | undefined,
): ReferenceData {
  const userList = (Array.isArray(users?.items) ? users.items : [])
    .map(mapUser)
    .filter((item): item is UserRef => item !== null)
  const customerList = (Array.isArray(customers?.items) ? customers.items : [])
    .map(mapCustomer)
    .filter((item): item is CustomerRef => item !== null)
  const categoryList = (Array.isArray(categories?.items) ? categories.items : [])
    .map(mapCategory)
    .filter((item): item is CategoryRef => item !== null)

  return {
    users: userList,
    customers: customerList,
    categories: categoryList,
    userMap: new Map(userList.map((item) => [item.id, item])),
    customerMap: new Map(customerList.map((item) => [item.id, item])),
    categoryMap: new Map(categoryList.map((item) => [item.id, item])),
  }
}

function mapComments(raw: RequestDetailDto['comments'], fallbackDate: string): RequestComment[] {
  return normalizeArray(raw).map((comment, index) => ({
    id: cleanText(comment.id) || `comment-${index}`,
    author: cleanText(comment.author) || 'Неизвестный автор',
    createdAt: normalizeDate(comment.createdAt) ?? fallbackDate,
    text: typeof comment.text === 'string' ? comment.text : '',
  }))
}

function mapTimeline(raw: RequestDetailDto['timeline'], fallbackDate: string): TimelineEntry[] {
  return normalizeArray(raw).map((entry, index) => ({
    id: cleanText(entry.id) || `timeline-${index}`,
    createdAt: normalizeDate(entry.createdAt) ?? fallbackDate,
    text: cleanText(entry.text) || 'Событие',
  }))
}

/**
 * Единственное место преобразования DTO заявки в view-модель.
 * Здесь же — подстановка безопасных значений для отсутствующих необязательных полей.
 */
export function mapRequest(dto: RequestListItemDto | RequestDetailDto, refs: ReferenceData): WorkflowRequest {
  const detail: Partial<RequestDetailDto> = isRecord(dto) ? dto : {}

  const rawTitle = cleanText(detail.title)
  const statusValid = isRequestStatus(detail.status)
  const priorityValid = isRequestPriority(detail.priority)
  const status: RequestStatus = statusValid ? (detail.status as RequestStatus) : DEFAULT_REQUEST_STATUS
  const priority: RequestPriority = priorityValid ? (detail.priority as RequestPriority) : DEFAULT_REQUEST_PRIORITY

  const customerId = cleanText(detail.customerId) || null
  const categoryId = cleanText(detail.categoryId) || null
  const assigneeId = cleanText(detail.assigneeId) || null

  const customer = customerId ? refs.customerMap.get(customerId) : undefined
  const category = categoryId ? refs.categoryMap.get(categoryId) : undefined
  const assignee = assigneeId ? refs.userMap.get(assigneeId) : undefined

  const createdAt = normalizeDate(detail.createdAt) ?? ''
  const updatedAt = normalizeDate(detail.updatedAt) ?? createdAt
  const dueDate = normalizeDate(detail.dueDate) ?? undefined

  const incomplete =
    rawTitle === '' ||
    customerId === null ||
    categoryId === null ||
    !statusValid ||
    !priorityValid

  const rawDescription = typeof detail.description === 'string' ? detail.description.trim() : ''

  return {
    id: cleanText(detail.id) || '—',
    title: rawTitle || 'Без названия',
    description: rawDescription || 'Описание не указано.',
    status,
    priority,
    client: customer?.name ?? 'Клиент не указан',
    clientId: customerId,
    category: category?.name ?? 'Без категории',
    categoryId,
    assignee: assignee?.shortName ?? null,
    assigneeId,
    createdBy: cleanText(detail.createdBy) || 'Не указан',
    createdAt,
    updatedAt,
    dueDate,
    incomplete,
    comments: mapComments(detail.comments, createdAt),
    timeline: mapTimeline(detail.timeline, createdAt),
  }
}

export function mapRequestList(
  items: RequestListItemDto[] | null | undefined,
  refs: ReferenceData,
): WorkflowRequest[] {
  if (!Array.isArray(items)) return []
  return items
    .filter((item): item is RequestListItemDto => isRecord(item) && cleanText(item.id) !== '')
    .map((item) => mapRequest(item, refs))
}

function safeCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

export function mapStats(stats: RequestStatsDto | null | undefined): KpiStat[] {
  const source = isRecord(stats) ? stats : undefined
  return [
    { key: 'new', label: 'Новые заявки', value: safeCount(source?.new), caption: 'Ожидают назначения' },
    { key: 'in_progress', label: 'В работе', value: safeCount(source?.inProgress), caption: 'Назначены исполнителям' },
    { key: 'waiting', label: 'Ожидают ответа', value: safeCount(source?.waiting), caption: 'Нужна информация' },
    { key: 'resolved', label: 'Решены', value: safeCount(source?.resolved), caption: 'За эту неделю' },
  ]
}

export function totalFromStats(stats: RequestStatsDto | null | undefined): number {
  return mapStats(stats).reduce((sum, stat) => sum + (typeof stat.value === 'number' ? stat.value : 0), 0)
}
