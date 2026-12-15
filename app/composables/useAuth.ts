import { initials as toInitials } from '~/utils/request-meta'

export interface AuthUser {
  name: string
  email: string
  role: string
}

const DEFAULT_USER: AuthUser = {
  name: 'Анна Кузнецова',
  email: '0000@mail.demo',
  role: 'Оператор',
}

export function useAuth() {
  const user = useState<AuthUser>('wf-user', () => ({ ...DEFAULT_USER }))

  const userInitials = computed(() => toInitials(user.value.name) || 'АК')

  function login(email: string): void {
    const trimmed = email.trim()
    if (trimmed) {
      user.value = { ...user.value, email: trimmed }
    }
  }

  function update(patch: Partial<AuthUser>): void {
    user.value = { ...user.value, ...patch }
  }

  function logout(): void {
    user.value = { ...DEFAULT_USER }
  }

  return { user, userInitials, login, update, logout }
}
