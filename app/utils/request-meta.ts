import type { RequestPriority, RequestStatus, SortOption } from '~/types/request'
import { REQUEST_PRIORITIES, REQUEST_STATUSES, SORT_OPTIONS } from '~/types/request'

export interface StatusMeta {
  value: RequestStatus
  label: string
  bg: string
  fg: string
}

export const STATUS_META: Record<RequestStatus, StatusMeta> = {
  new: { value: 'new', label: 'Новая', bg: 'var(--status-new-bg)', fg: 'var(--status-new-fg)' },
  assigned: { value: 'assigned', label: 'Назначена', bg: 'var(--status-assigned-bg)', fg: 'var(--status-assigned-fg)' },
  in_progress: { value: 'in_progress', label: 'В работе', bg: 'var(--status-progress-bg)', fg: 'var(--status-progress-fg)' },
  waiting: { value: 'waiting', label: 'Ожидание', bg: 'var(--status-waiting-bg)', fg: 'var(--status-waiting-fg)' },
  escalated: { value: 'escalated', label: 'Эскалирована', bg: 'var(--status-escalated-bg)', fg: 'var(--status-escalated-fg)' },
  resolved: { value: 'resolved', label: 'Решена', bg: 'var(--status-resolved-bg)', fg: 'var(--status-resolved-fg)' },
  closed: { value: 'closed', label: 'Закрыта', bg: 'var(--status-closed-bg)', fg: 'var(--status-closed-fg)' },
}

export interface PriorityMeta {
  value: RequestPriority
  label: string
  color: string
  icon: string
  weight: number
}

export const PRIORITY_META: Record<RequestPriority, PriorityMeta> = {
  critical: { value: 'critical', label: 'Критический', color: 'var(--priority-critical)', icon: 'alert', weight: 4 },
  high: { value: 'high', label: 'Высокий', color: 'var(--priority-high)', icon: 'chevrons-up', weight: 3 },
  normal: { value: 'normal', label: 'Обычный', color: 'var(--priority-normal)', icon: 'equals', weight: 2 },
  low: { value: 'low', label: 'Низкий', color: 'var(--priority-low)', icon: 'chevron-down', weight: 1 },
}

export const DEFAULT_REQUEST_STATUS: RequestStatus = 'new'
export const DEFAULT_REQUEST_PRIORITY: RequestPriority = 'normal'

export function isRequestStatus(value: unknown): value is RequestStatus {
  return typeof value === 'string' && (REQUEST_STATUSES as readonly string[]).includes(value)
}

export function isRequestPriority(value: unknown): value is RequestPriority {
  return typeof value === 'string' && (REQUEST_PRIORITIES as readonly string[]).includes(value)
}

export function isSortOption(value: unknown): value is SortOption {
  return typeof value === 'string' && (SORT_OPTIONS as readonly string[]).includes(value)
}

export function statusLabel(status: RequestStatus): string {
  return STATUS_META[status]?.label ?? status
}

export function priorityLabel(priority: RequestPriority): string {
  return PRIORITY_META[priority]?.label ?? priority
}

export function priorityWeight(priority: RequestPriority): number {
  return PRIORITY_META[priority]?.weight ?? 0
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
