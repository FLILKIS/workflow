export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id') ?? ''
  return proxyApi(event, 'GET', `/api/requests/${encodeURIComponent(id)}`)
})
