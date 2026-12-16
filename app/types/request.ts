import type { ApiRequestPriority, ApiRequestStatus, ApiSort } from '#shared/types/api'
import { API_PRIORITIES, API_SORTS, API_STATUSES } from '#shared/types/api'

export const REQUEST_STATUSES = API_STATUSES
export type RequestStatus = ApiRequestStatus

export const REQUEST_PRIORITIES = API_PRIORITIES
export type RequestPriority = ApiRequestPriority

export const SORT_OPTIONS = API_SORTS
export type SortOption = ApiSort

export interface TimelineEntry {
  id: string
  createdAt: string
  text: string
}

export interface RequestComment {
  id: string
  author: string
  createdAt: string
  text: string
}

/**
 * View-модель заявки: получается из DTO в `app/utils/api-mappers.ts`.
 * Все поля приведены к безопасному виду — компоненты не знают о «дырах» в ответах API.
 */
export interface WorkflowRequest {
  id: string
  title: string
  description: string
  status: RequestStatus
  priority: RequestPriority
  client: string
  clientId: string | null
  category: string
  categoryId: string | null
  assignee: string | null
  assigneeId: string | null
  createdBy: string
  createdAt: string
  updatedAt: string
  dueDate?: string
  /** true, если в записи API не хватало части необязательных полей */
  incomplete: boolean
  comments: RequestComment[]
  timeline: TimelineEntry[]
}

export interface RequestFilterState {
  search: string
  status: RequestStatus | 'all'
  priority: RequestPriority | 'all'
  /** 'all' | 'none' | id пользователя */
  assignee: string
  sort: SortOption
}

export interface KpiStat {
  key: string
  label: string
  value: number | string
  caption: string
}

export type Density = 'comfortable' | 'compact'
