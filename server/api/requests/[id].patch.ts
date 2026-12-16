export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id') ?? ''
  return proxyApi(event, 'PATCH', `/api/requests/${encodeURIComponent(id)}`)
})
