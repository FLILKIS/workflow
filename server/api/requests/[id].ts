import { createError, defineEventHandler, getRouterParam, getQuery } from 'h3'
import type { RequestDetail } from '../../../app/types/api'
import { requests, consumeSimulation } from '../../utils/data'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const simulated = consumeSimulation(typeof query.simulate === 'string' ? query.simulate : undefined)
  if (simulated === 429) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: 'Слишком много запросов. Попробуйте повторить чуть позже.',
    })
  }
  if (simulated === 500) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Временная ошибка сервера. Повторите запрос.',
    })
  }

  const id = Number(getRouterParam(event, 'id'))
  const found = requests.find((r) => r.id === id)
  if (!found) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
  }

  const detail: RequestDetail = { ...found }
  return detail
})
