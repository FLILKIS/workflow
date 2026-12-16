export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id') ?? ''
  return proxyApi(event, 'POST', `/api/requests/${encodeURIComponent(id)}/comments`)
})
