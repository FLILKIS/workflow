import type { ApiRequestPriority, ApiRequestStatus, ApiSort, RequestStatsDto } from '../types/api'
import { API_PRIORITIES, API_SORTS, API_STATUSES } from '../types/api'
import type { DbRequest } from './db'

export const DEFAULT_PAGE_SIZE = 12
export const MAX_PAGE_SIZE = 50

export interface NormalizedListQuery {
  search: string
  status: ApiRequestStatus | 'all'
  priority: ApiRequestPriority | 'all'
  assignee: string
  customer: string
  category: string
  sort: ApiSort
  page: number
  limit: number
}

function asString(value: unknown): string {
  if (Array.isArray(value)) return asString(value[0])
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return ''
}

function isOneOf<T extends string>(value: string, list: readonly T[]): value is T {
  return (list as readonly string[]).includes(value)
}

export function isApiStatus(value: unknown): value is ApiRequestStatus {
  return typeof value === 'string' && isOneOf(value, API_STATUSES)
}

export function isApiPriority(value: unknown): value is ApiRequestPriority {
  return typeof value === 'string' && isOneOf(value, API_PRIORITIES)
}

export function isApiSort(value: unknown): value is ApiSort {
  return typeof value === 'string' && isOneOf(value, API_SORTS)
}

const ID_RE = /^[A-Za-z0-9_-]{1,40}$/

/** Приводит произвольные query-параметры к безопасному нормализованному виду. */
export function normalizeListQuery(raw: Record<string, unknown> = {}): NormalizedListQuery {
  const search = asString(raw.search).trim().slice(0, 120)
  const statusRaw = asString(raw.status)
  const priorityRaw = asString(raw.priority)
  const sortRaw = asString(raw.sort)
  const assigneeRaw = asString(raw.assignee).trim()
  const customerRaw = asString(raw.customer).trim()
  const categoryRaw = asString(raw.category).trim()
  const pageRaw = Number.parseInt(asString(raw.page), 10)
  const limitRaw = Number.parseInt(asString(raw.limit), 10)

  return {
    search,
    status: isApiStatus(statusRaw) ? statusRaw : 'all',
    priority: isApiPriority(priorityRaw) ? priorityRaw : 'all',
    assignee: assigneeRaw === 'none' || ID_RE.test(assigneeRaw) ? assigneeRaw : 'all',
    customer: ID_RE.test(customerRaw) ? customerRaw : 'all',
    category: ID_RE.test(categoryRaw) ? categoryRaw : 'all',
    sort: isApiSort(sortRaw) ? sortRaw : 'new',
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
    limit: Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE,
  }
}

const PRIORITY_WEIGHT: Record<ApiRequestPriority, number> = {
  critical: 4,
  high: 3,
  normal: 2,
  low: 1,
}

export function priorityWeight(priority: ApiRequestPriority | null | undefined): number {
  return PRIORITY_WEIGHT[priority ?? 'normal'] ?? 2
}

function createdAtTime(request: DbRequest): number {
  const time = Date.parse(request.createdAt ?? '')
  return Number.isNaN(time) ? 0 : time
}

function displayTitle(request: DbRequest): string {
  const title = request.title?.trim()
  return title ? title : 'Без названия'
}

export function filterRequests(requests: DbRequest[], query: NormalizedListQuery): DbRequest[] {
  const search = query.search.toLowerCase()

  return requests.filter((request) => {
    if (query.status !== 'all' && (request.status ?? 'new') !== query.status) return false
    if (query.priority !== 'all' && (request.priority ?? 'normal') !== query.priority) return false
    if (query.assignee === 'none' && request.assigneeId) return false
    if (query.assignee !== 'all' && query.assignee !== 'none' && request.assigneeId !== query.assignee) return false
    if (query.customer !== 'all' && request.customerId !== query.customer) return false
    if (query.category !== 'all' && request.categoryId !== query.category) return false
    if (search) {
      // Поиск по номеру и названию заявки (как в плейсхолдере «Номер или название заявки»).
      const haystack = [`#${request.id}`, request.id, request.title ?? ''].join(' ').toLowerCase()
      if (!haystack.includes(search)) return false
    }
    return true
  })
}

export function sortRequests(requests: DbRequest[], sort: ApiSort): DbRequest[] {
  const sorted = [...requests]
  switch (sort) {
    case 'old':
      sorted.sort((a, b) => createdAtTime(a) - createdAtTime(b) || a.id.localeCompare(b.id))
      break
    case 'priority':
      sorted.sort(
        (a, b) =>
          priorityWeight(b.priority) - priorityWeight(a.priority) ||
          createdAtTime(b) - createdAtTime(a) ||
          b.id.localeCompare(a.id),
      )
      break
    case 'title':
      sorted.sort((a, b) => displayTitle(a).localeCompare(displayTitle(b), 'ru'))
      break
    default:
      sorted.sort((a, b) => createdAtTime(b) - createdAtTime(a) || b.id.localeCompare(a.id))
  }
  return sorted
}

export interface Paginated<T> {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

/** Страница нормализуется в диапазон [1..totalPages], чтобы прямая ссылка с page=99 не давала пустой список. */
export function paginate<T>(list: T[], page: number, limit: number): Paginated<T> {
  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * limit
  return { items: list.slice(start, start + limit), page: safePage, limit, total, totalPages }
}

export function computeStats(requests: DbRequest[]): RequestStatsDto {
  const count = (...statuses: ApiRequestStatus[]) =>
    requests.filter((request) => statuses.includes(request.status ?? 'new')).length

  return {
    new: count('new'),
    inProgress: count('assigned', 'in_progress'),
    waiting: count('waiting', 'escalated'),
    resolved: count('resolved', 'closed'),
  }
}

/** Запись считается неполной, если отсутствуют обязательные для отображения поля. */
export function isIncompleteRequest(request: DbRequest): boolean {
  const hasTitle = typeof request.title === 'string' && request.title.trim().length > 0
  const hasCustomer = typeof request.customerId === 'string' && request.customerId.length > 0
  const hasCategory = typeof request.categoryId === 'string' && request.categoryId.length > 0
  const hasStatus = isApiStatus(request.status)
  const hasPriority = isApiPriority(request.priority)
  return !hasTitle || !hasCustomer || !hasCategory || !hasStatus || !hasPriority
}
