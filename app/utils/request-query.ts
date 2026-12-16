import type { RequestFilterState } from '~/types/request'
import { isRequestPriority, isRequestStatus, isSortOption } from '~/utils/request-meta'

export const PAGE_SIZE = 12

export const DEFAULT_FILTERS: Readonly<RequestFilterState> = Object.freeze({
  search: '',
  status: 'all',
  priority: 'all',
  assignee: 'all',
  sort: 'new',
})

const ASSIGNEE_RE = /^[A-Za-z0-9_-]{1,40}$/

function single(value: unknown): string {
  if (Array.isArray(value)) return single(value[0])
  return typeof value === 'string' ? value : ''
}

export interface ParsedListQuery {
  filters: RequestFilterState
  page: number
}

/** Разбирает query-параметры URL в состояние фильтров; неизвестные значения заменяются на значения по умолчанию. */
export function parseListQuery(query: Record<string, unknown> | undefined): ParsedListQuery {
  const source = query ?? {}
  const statusRaw = single(source.status)
  const priorityRaw = single(source.priority)
  const sortRaw = single(source.sort)
  const assigneeRaw = single(source.assignee).trim().slice(0, 40)
  const pageRaw = Number.parseInt(single(source.page), 10)

  return {
    filters: {
      search: single(source.search).trim().slice(0, 120),
      status: isRequestStatus(statusRaw) ? statusRaw : 'all',
      priority: isRequestPriority(priorityRaw) ? priorityRaw : 'all',
      assignee: assigneeRaw === 'none' || ASSIGNEE_RE.test(assigneeRaw) ? assigneeRaw : 'all',
      sort: isSortOption(sortRaw) ? sortRaw : 'new',
    },
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.min(pageRaw, 9999) : 1,
  }
}

/** Сериализует фильтры в чистый URL-query: значения по умолчанию опускаются. */
export function serializeListQuery(filters: RequestFilterState, page: number): Record<string, string> {
  const query: Record<string, string> = {}
  const search = filters.search.trim()
  if (search) query.search = search
  if (filters.status !== 'all') query.status = filters.status
  if (filters.priority !== 'all') query.priority = filters.priority
  if (filters.assignee !== 'all') query.assignee = filters.assignee
  if (filters.sort !== 'new') query.sort = filters.sort
  if (page > 1) query.page = String(page)
  return query
}

/** Параметры запроса к GET /api/requests. */
export function buildApiQuery(
  filters: RequestFilterState,
  page: number,
  limit: number = PAGE_SIZE,
): Record<string, string | number> {
  const query: Record<string, string | number> = { sort: filters.sort, page, limit }
  const search = filters.search.trim()
  if (search) query.search = search
  if (filters.status !== 'all') query.status = filters.status
  if (filters.priority !== 'all') query.priority = filters.priority
  if (filters.assignee !== 'all') query.assignee = filters.assignee
  return query
}

/** Проверяет, совпадает ли query из URL с каноническим (без лишних/некорректных параметров). */
export function isCanonicalQuery(
  rawQuery: Record<string, unknown>,
  normalizedQuery: Record<string, string>,
): boolean {
  const rawKeys = Object.keys(rawQuery).filter((key) => rawQuery[key] !== undefined && rawQuery[key] !== null)
  const normalizedKeys = Object.keys(normalizedQuery)
  if (rawKeys.length !== normalizedKeys.length) return false
  return rawKeys.every((key) => rawQuery[key] === normalizedQuery[key])
}

export function hasActiveFilters(filters: RequestFilterState): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.assignee !== 'all' ||
    filters.sort !== DEFAULT_FILTERS.sort
  )
}
