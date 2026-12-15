import { createError, defineEventHandler, getQuery } from 'h3'
import type { CategoriesResponse } from '../../../app/types/api'
import { categories, consumeSimulation } from '../../utils/data'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const simulated = consumeSimulation(typeof query.simulate === 'string' ? query.simulate : undefined)
  if (simulated === 429) {
    throw createError({ statusCode: 429, statusMessage: 'Too Many Requests', message: 'Слишком много запросов. Попробуйте повторить чуть позже.' })
  }
  if (simulated === 500) {
    throw createError({ statusCode: 500, statusMessage: 'Internal Server Error', message: 'Временная ошибка сервера. Повторите запрос.' })
  }
  const response: CategoriesResponse = { items: categories }
  return response
})
