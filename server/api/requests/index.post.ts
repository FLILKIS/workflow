export default defineEventHandler((event) => proxyApi(event, 'POST', '/api/requests'))
