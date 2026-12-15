import { createError, defineEventHandler, getQuery } from 'h3'
import type {
  AssignmentFilter,
  ApiRequestPriority,
  ApiRequestStatus,
  RequestsResponse,
  RequestsSummary,
  RequestItem,
} from '../../../app/types/api'
import { requests, consumeSimulation } from '../../utils/data'

const VALID_STATUSES: ApiRequestStatus[] = ['new', 'assigned', 'waiting', 'in_progress', 'escalated', 'resolved', 'closed']
const VALID_PRIORITIES: ApiRequestPriority[] = ['low', 'normal', 'high', 'critical']
const PRIORITY_ORDER: Record<ApiRequestPriority, number> = { low: 0, normal: 1, high: 2, critical: 3 }
const VALID_SORT_BY = ['createdAt', 'updatedAt', 'number', 'title', 'priority'] as const

type SortBy = (typeof VALID_SORT_BY)[number]

function toItem(r: (typeof requests)[number]): RequestItem {
  return {
    id: r.id,
    number: r.number,
    title: r.title,
    status: r.status,
    priority: r.priority,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    categoryId: r.categoryId,
    customerId: r.customerId,
    assigneeId: r.assigneeId,
  }
}

function buildSummary(): RequestsSummary {
  return {
    total: requests.length,
    new: requests.filter((r) => r.status === 'new').length,
    inProgress: requests.filter((r) => r.status === 'assigned' || r.status === 'in_progress').length,
    waiting: requests.filter((r) => r.status === 'waiting' || r.status === 'escalated').length,
    resolved: requests.filter((r) => r.status === 'resolved' || r.status === 'closed').length,
  }
}

export default defineEventHandler((event) => {
  const query = getQuery(event)

  const simulated = consumeSimulation(typeof query.simulate === 'string' ? query.simulate : undefined)
  if (simulated === 429) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: 'Слишком много запросов. Попробуйте повторить чуть позже.',
    })
  }
  if (simulated === 500) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Временная ошибка сервера. Повторите запрос.',
    })
  }

  const q = (typeof query.q === 'string' ? query.q : '').trim().toLowerCase()
  const status = typeof query.status === 'string' && VALID_STATUSES.includes(query.status as ApiRequestStatus)
    ? (query.status as ApiRequestStatus)
    : undefined
  const priority = typeof query.priority === 'string' && VALID_PRIORITIES.includes(query.priority as ApiRequestPriority)
    ? (query.priority as ApiRequestPriority)
    : undefined
  const assignment: AssignmentFilter = query.assignment === 'assigned' || query.assignment === 'unassigned'
    ? query.assignment
    : 'all'
  const assigneeId = query.assigneeId !== undefined && query.assigneeId !== '' && Number.isFinite(Number(query.assigneeId))
    ? Number(query.assigneeId)
    : undefined

  const page = Math.max(1, Number(query.page) || 1)
  const perPage = Math.min(50, Math.max(1, Number(query.perPage) || 12))
  const sortBy: SortBy = VALID_SORT_BY.includes(String(query.sortBy) as SortBy)
    ? (String(query.sortBy) as SortBy)
    : 'createdAt'
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc'

  let list = requests.filter((r) => {
    if (q) {
      const haystack = `${r.number} ${r.title ?? ''} ${r.description ?? ''}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    if (status && r.status !== status) return false
    if (priority && r.priority !== priority) return false
    if (assignment === 'assigned' && r.assigneeId === undefined) return false
    if (assignment === 'unassigned' && r.assigneeId !== undefined) return false
    if (assigneeId !== undefined && r.assigneeId !== assigneeId) return false
    return true
  })

  list = [...list].sort((a, b) => {
    let cmp = 0
    switch (sortBy) {
      case 'number':
        cmp = a.number.localeCompare(b.number, 'ru', { numeric: true })
        break
      case 'title':
        cmp = (a.title ?? '').localeCompare(b.title ?? '', 'ru')
        break
      case 'priority':
        cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
        break
      case 'updatedAt':
        cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
        break
      case 'createdAt':
      default:
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        break
    }
    return sortOrder === 'asc' ? cmp : -cmp
  })

  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * perPage
  const items = list.slice(start, start + perPage).map(toItem)

  const response: RequestsResponse = {
    items,
    total,
    page: safePage,
    perPage,
    totalPages,
    summary: buildSummary(),
  }
  return response
})