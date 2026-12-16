import type { H3Event } from 'h3'
import { handleApiRequest } from '#shared/api/handlers'

/**
 * Проксирует запрос в общий обработчик API (тот же, что используется клиентским fallback
 * для статической сборки) и переносит статус/заголовки ответа в Nitro-ответ.
 */
export async function proxyApi(event: H3Event, method: string, path: string): Promise<unknown> {
  let body: unknown
  if (method !== 'GET' && method !== 'HEAD') {
    try {
      body = await readBody(event)
    } catch {
      body = undefined
    }
  }

  const result = await handleApiRequest({
    method,
    path,
    query: getQuery(event) as Record<string, unknown>,
    headers: getRequestHeaders(event),
    body,
  })

  setResponseStatus(event, result.status)
  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) {
      setResponseHeader(event, key, value)
    }
  }

  return result.body
}
