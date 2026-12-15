import { onScopeDispose, ref, watch, type Ref } from 'vue'

/**
 * Debounce для реактивного значения: возвращает ref, который обновляется
 * только спустя `delay` мс после последнего изменения источника.
 * Используется для поиска, чтобы не отправлять запрос на каждый символ.
 */
export function useDebounce<T>(source: Ref<T>, delay = 350): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })

  return debounced
}