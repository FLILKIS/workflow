import type { Density } from '~/types/request'

const STORAGE_KEY = 'wf-density'

function readStored(): Density {
  if (import.meta.client) {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'comfortable' || saved === 'compact') return saved
    } catch {
      /* localStorage может быть недоступен */
    }
  }
  return 'comfortable'
}

export function useDensity() {
  const density = useState<Density>('wf-density', () => readStored())

  function setDensity(value: Density): void {
    density.value = value
    if (import.meta.client) {
      try {
        window.localStorage.setItem(STORAGE_KEY, value)
      } catch {
        /* ignore */
      }
    }
  }

  return { density, setDensity }
}
