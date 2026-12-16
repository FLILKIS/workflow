import type {
  AddCommentInput,
  ApiErrorDto,
  ApiRequestPriority,
  ApiRequestStatus,
  CategoryDto,
  CreateRequestInput,
  CustomerDto,
  RequestDetailDto,
  RequestListItemDto,
  UpdateRequestInput,
  UserDto,
} from '../types/api'
import { API_PRIORITIES } from '../types/api'
import type { ApiDatabase, DbRequest } from './db'
import { getDatabase } from './db'
import {
  computeStats,
  filterRequests,
  isApiPriority,
  isIncompleteRequest,
  normalizeListQuery,
  paginate,
  sortRequests,
} from './query'

export interface ApiHandlerContext {
  method: string
  path: string
  query?: Record<string, unknown>
  headers?: Record<string, string | string[] | undefined>
  body?: unknown
}

export interface ApiHandlerResult {
  status: number
  headers?: Record<string, string>
  body: unknown
}

const LATENCY_READ_MS = 260
const LATENCY_WRITE_MS = 140
const RETRY_AFTER_SECONDS = 5

const STATUS_LABELS: Record<ApiRequestStatus, string> = {
  new: 'Новая',
  assigned: 'Назначена',
  in_progress: 'В работе',
  waiting: 'Ожидание',
  escalated: 'Эскалирована',
  resolved: 'Решена',
  closed: 'Закрыта',
}

const PRIORITY_LABELS: Record<ApiRequestPriority, string> = {
  critical: 'Критический',
  high: 'Высокий',
  normal: 'Обычный',
  low: 'Низкий',
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function jsonHeaders(extra?: Record<string, string>): Record<string, string> {
  return { 'Content-Type': 'application/json; charset=utf-8', ...extra }
}

function ok(body: unknown, status = 200): ApiHandlerResult {
  return { status, headers: jsonHeaders(), body }
}

function apiError(
  statusCode: number,
  code: string,
  message: string,
  extra?: { retryAfterSeconds?: number; headers?: Record<string, string> },
): ApiHandlerResult {
  const body: ApiErrorDto = {
    statusCode,
    code,
    message,
    ...(extra?.retryAfterSeconds !== undefined ? { retryAfterSeconds: extra.retryAfterSeconds } : {}),
  }
  return { status: statusCode, headers: jsonHeaders(extra?.headers), body }
}

function headerValue(headers: ApiHandlerContext['headers'], name: string): string | undefined {
  if (!headers) return undefined
  const lower = name.toLowerCase()
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== lower || value === undefined) continue
    return Array.isArray(value) ? value[0] : value
  }
  return undefined
}

function readFailure(headers: ApiHandlerContext['headers']): '429' | '500' | null {
  const raw = headerValue(headers, 'x-mock-fail')
  return raw === '429' || raw === '500' ? raw : null
}

function pathSegments(path: string): string[] {
  const clean = (path.split('?')[0] ?? '').replace(/^\/?api\/?/i, '')
  return clean
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment)
      } catch {
        return segment
      }
    })
}

function normalizeId(raw: string): string {
  return raw.replace(/^#/, '').trim()
}

function toListItemDto(request: DbRequest): RequestListItemDto {
  const dto: RequestListItemDto = { id: request.id }
  if (request.title !== undefined) dto.title = request.title
  if (request.status !== undefined) dto.status = request.status
  if (request.priority !== undefined) dto.priority = request.priority
  if (request.customerId !== undefined) dto.customerId = request.customerId
  if (request.assigneeId !== undefined) dto.assigneeId = request.assigneeId
  if (request.categoryId !== undefined) dto.categoryId = request.categoryId
  if (request.createdAt !== undefined) dto.createdAt = request.createdAt
  if (request.updatedAt !== undefined) dto.updatedAt = request.updatedAt
  if (request.dueDate !== undefined) dto.dueDate = request.dueDate
  return dto
}

function toDetailDto(request: DbRequest): RequestDetailDto {
  return {
    ...toListItemDto(request),
    ...(request.description !== undefined ? { description: request.description } : {}),
    ...(request.createdBy !== undefined ? { createdBy: request.createdBy } : {}),
    comments: request.comments.map((comment) => ({ ...comment })),
    timeline: request.timeline.map((entry) => ({ ...entry })),
  }
}

function pushTimeline(request: DbRequest, text: string): void {
  request.timeline.push({
    id: `${request.id}-t${request.timeline.length + 1}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    text,
  })
}

function listResult(db: ApiDatabase, rawQuery: Record<string, unknown> | undefined): ApiHandlerResult {
  const query = normalizeListQuery(rawQuery ?? {})
  const filtered = filterRequests(db.requests, query)
  const sorted = sortRequests(filtered, query.sort)
  const page = paginate(sorted, query.page, query.limit)

  return ok({
    items: page.items.map(toListItemDto),
    meta: {
      page: page.page,
      limit: page.limit,
      total: page.total,
      totalPages: page.totalPages,
      stats: computeStats(db.requests),
      incompleteCount: db.requests.filter(isIncompleteRequest).length,
    },
  })
}

function parseCreateInput(db: ApiDatabase, body: unknown): CreateRequestInput | { error: string } {
  if (!body || typeof body !== 'object') return { error: 'Некорректные данные запроса' }
  const raw = body as Record<string, unknown>

  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  if (title.length < 3) return { error: 'Укажите название заявки (минимум 3 символа)' }

  const customerId = typeof raw.customerId === 'string' && raw.customerId.trim() ? raw.customerId.trim() : null
  if (customerId && !db.customers.some((customer) => customer.id === customerId)) {
    return { error: 'Клиент не найден' }
  }

  let priority: ApiRequestPriority = 'normal'
  if (raw.priority !== undefined && raw.priority !== null) {
    if (!isApiPriority(raw.priority)) return { error: 'Некорректный приоритет' }
    priority = raw.priority
  }

  const description = typeof raw.description === 'string' ? raw.description.trim() : ''
  const author = typeof raw.author === 'string' && raw.author.trim() ? raw.author.trim() : 'Пользователь'

  return { title, customerId, priority, description, author }
}

function createResult(db: ApiDatabase, body: unknown): ApiHandlerResult {
  const input = parseCreateInput(db, body)
  if ('error' in input) return apiError(422, 'VALIDATION_ERROR', input.error)

  const now = new Date()
  const due = new Date(now)
  due.setDate(due.getDate() + 2)
  const id = String(db.nextRequestNumber)
  db.nextRequestNumber += 1
  const author = input.author ?? 'Пользователь'

  const created: DbRequest = {
    id,
    title: input.title,
    description: input.description?.trim() ? input.description.trim() : undefined,
    status: 'new',
    priority: input.priority ?? 'normal',
    customerId: input.customerId ?? null,
    assigneeId: null,
    categoryId: 'cat6',
    createdBy: author,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    dueDate: due.toISOString(),
    timeline: [{ id: `${id}-t1`, createdAt: now.toISOString(), text: `Заявка создана · ${author}` }],
    comments: [],
  }
  db.requests.unshift(created)
  return ok({ item: toDetailDto(created) }, 201)
}

function patchResult(db: ApiDatabase, request: DbRequest, body: unknown): ApiHandlerResult {
  if (!body || typeof body !== 'object') return apiError(422, 'VALIDATION_ERROR', 'Некорректные данные запроса')
  const raw = body as Record<string, unknown>
  let changed = false

  if ('assigneeId' in raw) {
    const value = raw.assigneeId
    if (value !== null && typeof value !== 'string') {
      return apiError(422, 'VALIDATION_ERROR', 'Некорректный исполнитель')
    }
    const assigneeId = typeof value === 'string' && value.trim() ? value.trim() : null
    if (assigneeId && !db.users.some((user) => user.id === assigneeId)) {
      return apiError(422, 'VALIDATION_ERROR', 'Исполнитель не найден')
    }
    if ((request.assigneeId ?? null) !== assigneeId) {
      request.assigneeId = assigneeId
      if (request.status === 'new' && assigneeId) {
        const oldStatus: ApiRequestStatus = request.status
        const newStatus: ApiRequestStatus = 'assigned'
        request.status = newStatus
        pushTimeline(request, `Статус изменён: ${STATUS_LABELS[oldStatus]} → ${STATUS_LABELS[newStatus]}`)
      }
      const user = assigneeId ? db.users.find((item) => item.id === assigneeId) : null
      pushTimeline(request, assigneeId ? `Исполнитель назначен: ${user?.name ?? assigneeId}` : 'Исполнитель снят с заявки')
      changed = true
    }
  }

  if ('priority' in raw) {
    const value = raw.priority
    if (!isApiPriority(value)) return apiError(422, 'VALIDATION_ERROR', 'Некорректный приоритет')
    if ((request.priority ?? 'normal') !== value) {
      const oldPriority: ApiRequestPriority = request.priority ?? 'normal'
      request.priority = value
      pushTimeline(request, `Приоритет изменён: ${PRIORITY_LABELS[oldPriority]} → ${PRIORITY_LABELS[value]}`)
      changed = true
    }
  }

  if (changed) request.updatedAt = new Date().toISOString()
  return ok({ item: toDetailDto(request) })
}

function addCommentResult(request: DbRequest, body: unknown): ApiHandlerResult {
  if (!body || typeof body !== 'object') return apiError(422, 'VALIDATION_ERROR', 'Некорректные данные запроса')
  const raw = body as Record<string, unknown>
  const text = typeof raw.text === 'string' ? raw.text.trim() : ''
  if (!text) return apiError(422, 'VALIDATION_ERROR', 'Введите текст комментария')
  const author = typeof raw.author === 'string' && raw.author.trim() ? raw.author.trim() : 'Пользователь'

  const now = new Date().toISOString()
  request.comments.push({
    id: `${request.id}-c${request.comments.length + 1}-${Date.now()}`,
    author,
    createdAt: now,
    text,
  })
  pushTimeline(request, `Комментарий добавлен · ${author}`)
  request.updatedAt = now
  return ok({ item: toDetailDto(request) })
}

/**
 * Единый обработчик API. Используется Nitro-роутами (server/api/**)
 * и клиентским fallback-плагином для статической сборки на GitHub Pages.
 */
export async function handleApiRequest(ctx: ApiHandlerContext): Promise<ApiHandlerResult> {
  const method = (ctx.method || 'GET').toUpperCase()
  const segments = pathSegments(ctx.path || '/api')
  const resource = segments[0] ?? ''
  const failure = method === 'GET' ? readFailure(ctx.headers) : null

  if (failure) {
    await sleep(LATENCY_READ_MS)
    if (failure === '429') {
      return apiError(429, 'RATE_LIMITED', 'Слишком много запросов. Попробуйте ещё раз через несколько секунд.', {
        retryAfterSeconds: RETRY_AFTER_SECONDS,
        headers: { 'Retry-After': String(RETRY_AFTER_SECONDS) },
      })
    }
    return apiError(500, 'INTERNAL_ERROR', 'На сервере произошла временная ошибка.')
  }

  const db = getDatabase()

  if (resource === 'users' && method === 'GET' && segments.length === 1) {
    await sleep(LATENCY_READ_MS)
    return ok({ items: db.users.map((user): UserDto => ({ ...user })) })
  }

  if (resource === 'customers' && method === 'GET' && segments.length === 1) {
    await sleep(LATENCY_READ_MS)
    return ok({ items: db.customers.map((customer): CustomerDto => ({ ...customer })) })
  }

  if (resource === 'categories' && method === 'GET' && segments.length === 1) {
    await sleep(LATENCY_READ_MS)
    return ok({ items: db.categories.map((category): CategoryDto => ({ ...category })) })
  }

  if (resource === 'requests') {
    if (segments.length === 1 && method === 'GET') {
      await sleep(LATENCY_READ_MS)
      return listResult(db, ctx.query)
    }

    if (segments.length === 1 && method === 'POST') {
      await sleep(LATENCY_WRITE_MS)
      return createResult(db, ctx.body)
    }

    if (segments.length === 2) {
      const id = normalizeId(segments[1] ?? '')
      const request = db.requests.find((item) => item.id === id)
      if (!request) return apiError(404, 'NOT_FOUND', 'Заявка не найдена')

      if (method === 'GET') {
        await sleep(LATENCY_READ_MS)
        return ok({ item: toDetailDto(request) })
      }
      if (method === 'PATCH') {
        await sleep(LATENCY_WRITE_MS)
        return patchResult(db, request, ctx.body)
      }
    }

    if (segments.length === 3 && segments[2] === 'comments' && method === 'POST') {
      const id = normalizeId(segments[1] ?? '')
      const request = db.requests.find((item) => item.id === id)
      if (!request) return apiError(404, 'NOT_FOUND', 'Заявка не найдена')
      await sleep(LATENCY_WRITE_MS)
      return addCommentResult(request, ctx.body)
    }
  }

  return apiError(404, 'NOT_FOUND', 'Ресурс не найден')
}

export type { UpdateRequestInput, AddCommentInput }
