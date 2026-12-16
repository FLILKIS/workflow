import type { CategoriesResponse, CustomersResponse, UsersResponse } from '#shared/types/api'
import type { ReferenceData } from '~/utils/api-mappers'
import { EMPTY_REFERENCE, mapReferenceData } from '~/utils/api-mappers'

/**
 * Загружает справочники (пользователи, клиенты, категории) через useAsyncData.
 * Кэш общий для всех страниц (ключ `wf-reference`), повтор — через `refresh`.
 */
export function useReferenceData() {
  const { data, pending, error, refresh } = useAsyncData<ReferenceData>('wf-reference', async () => {
    const [users, customers, categories] = await Promise.all([
      $fetch<UsersResponse>('/api/users'),
      $fetch<CustomersResponse>('/api/customers'),
      $fetch<CategoriesResponse>('/api/categories'),
    ])
    return mapReferenceData(users, customers, categories)
  })

  const reference = computed<ReferenceData>(() => data.value ?? EMPTY_REFERENCE)

  return { reference, pending, error, refresh }
}
