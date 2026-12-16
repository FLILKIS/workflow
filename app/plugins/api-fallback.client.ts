import { handleApiRequest } from '#shared/api/handlers'

/**
 * Fallback для статической сборки (GitHub Pages): там нет Nitro-сервера,
 * поэтому запросы к `${baseURL}api/**` обслуживает тот же самый обработчик,
 * что и серверные роуты server/api/**. Включается флагом NUXT_STATIC_API=1 при сборке.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  if (!config.public.staticApi) return

  const baseURL = typeof config.app.baseURL === 'string' ? config.app.baseURL : '/'
  const normalizedBase = baseURL.endsWith('/') ? baseURL : `${baseURL}/`
  const apiPrefix = `${normalizedBase}api/`
  const originalFetch = window.fetch.bind(window)

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : new Request(input, init)
    const url = new URL(request.url, window.location.origin)

    if (url.origin !== window.location.origin || !url.pathname.startsWith(apiPrefix)) {
      return originalFetch(input, init)
    }

    const path = `/api/${url.pathname.slice(apiPrefix.length)}`
    const query: Record<string, string> = {}
    url.searchParams.forEach((value, key) => {
      query[key] = value
    })

    const headers: Record<string, string> = {}
    request.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value
    })

    let body: unknown
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      try {
        const text = await request.clone().text()
        body = text ? JSON.parse(text) : undefined
      } catch {
        body = undefined
      }
    }

    const result = await handleApiRequest({ method: request.method, path, query, headers, body })

    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...(result.headers ?? {}) },
    })
  }
})
