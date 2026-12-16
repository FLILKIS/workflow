import type { ApiErrorDto } from '#shared/types/api'

export type ApiErrorKind = 'rate-limit' | 'server' | 'not-found' | 'validation' | 'network' | 'unknown'

export interface ApiErrorInfo {
  kind: ApiErrorKind
  status: number | null
  title: string
  message: string
  retryAfterSeconds?: number
  canRetry: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toStatusCode(value: unknown): number | null {
  const num = typeof value === 'number' ? value : typeof value === 'string' ? Number.parseInt(value, 10) : NaN
  return Number.isFinite(num) && num >= 400 ? num : null
}

function readStatus(error: unknown): number | null {
  if (!isRecord(error)) return null
  const fromTop = toStatusCode(error.statusCode) ?? toStatusCode(error.status)
  if (fromTop !== null) return fromTop
  if (isRecord(error.response)) return toStatusCode(error.response.status)
  return null
}

function readApiError(error: unknown): Partial<ApiErrorDto> {
  if (!isRecord(error) || !isRecord(error.data)) return {}
  const data = error.data
  const result: Partial<ApiErrorDto> = {}
  if (typeof data.code === 'string') result.code = data.code
  if (typeof data.message === 'string') result.message = data.message
  if (typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0) {
    result.retryAfterSeconds = data.retryAfterSeconds
  }
  return result
}

/** Преобразует ошибку ofetch/useAsyncData в понятное описание для интерфейса. */
export function parseApiError(error: unknown): ApiErrorInfo {
  const status = readStatus(error)
  const data = readApiError(error)

  if (status === 429) {
    const retryAfterSeconds = data.retryAfterSeconds ?? 5
    return {
      kind: 'rate-limit',
      status,
      title: 'Слишком много запросов',
      message: `Сервер временно ограничил частоту запросов. Подождите ${retryAfterSeconds} с и повторите попытку.`,
      retryAfterSeconds,
      canRetry: true,
    }
  }

  if (status !== null && status >= 500) {
    return {
      kind: 'server',
      status,
      title: 'Ошибка сервера',
      message: 'На сервере произошла временная ошибка. Попробуйте повторить запрос.',
      canRetry: true,
    }
  }

  if (status === 404) {
    return {
      kind: 'not-found',
      status,
      title: 'Не найдено',
      message: data.message ?? 'Данные не найдены.',
      canRetry: false,
    }
  }

  if (status === 400 || status === 422) {
    return {
      kind: 'validation',
      status,
      title: 'Проверьте данные',
      message: data.message ?? 'Некорректные данные запроса.',
      canRetry: false,
    }
  }

  if (status === null) {
    return {
      kind: 'network',
      status: null,
      title: 'Нет соединения',
      message: 'Проверьте соединение и повторите загрузку.',
      canRetry: true,
    }
  }

  return {
    kind: 'unknown',
    status,
    title: 'Не удалось загрузить данные',
    message: data.message ?? 'Произошла ошибка при загрузке данных. Попробуйте ещё раз.',
    canRetry: true,
  }
}

/** Заголовок и описание для панели состояния ошибки (тексты из макета для 429/500). */
export function errorPanelText(
  info: ApiErrorInfo,
  subject: 'заявки' | 'заявку' | 'данные' = 'данные',
): { title: string; description: string } {
  if (info.kind === 'rate-limit' || info.kind === 'not-found') {
    return { title: info.title, description: info.message }
  }
  return { title: `Не удалось загрузить ${subject}`, description: info.message }
}
