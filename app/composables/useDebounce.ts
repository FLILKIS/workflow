import type { Ref } from 'vue'
import { onBeforeUnmount, shallowRef, watch } from 'vue'

/**
 * Возвращает ref, значение которого обновляется только после паузы `delay` мс
 * без изменений исходного ref. Таймер очищается при размонтировании компонента.
 */
export function useDebounce<T>(source: Ref<T>, delay = 350): Ref<T> {
  const debounced = shallowRef<T>(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  watch(source, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      debounced.value = value
    }, delay)
  })

  onBeforeUnmount(() => {
    if (timer) clearTimeout(timer)
  })

  return debounced
}
