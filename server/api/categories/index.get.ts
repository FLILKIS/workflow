export default defineEventHandler((event) => proxyApi(event, 'GET', '/api/categories'))
