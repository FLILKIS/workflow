export const REQUEST_STATUSES = [
  'new',
  'assigned',
  'in_progress',
  'waiting',
  'escalated',
  'resolved',
  'closed',
] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const REQUEST_PRIORITIES = ['critical', 'high', 'normal', 'low'] as const
export type RequestPriority = (typeof REQUEST_PRIORITIES)[number]

export type SortOption = 'new' | 'old' | 'priority' | 'title'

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

export interface WorkflowRequest {
  id: string
  title: string
  description: string
  status: RequestStatus
  priority: RequestPriority
  client: string
  category: string
  assignee: string | null
  createdBy: string
  createdAt: string
  updatedAt: string
  dueDate?: string
  timeline: TimelineEntry[]
  comments: RequestComment[]
}

export interface RequestFilterState {
  search: string
  status: RequestStatus | 'all'
  priority: RequestPriority | 'all'
  assignee: string
  sort: SortOption
}

export interface KpiStat {
  key: string
  label: string
  value: number | string
  caption: string
}

export type DataScenario = 'ready' | 'loading' | 'empty' | 'error'

export type Density = 'comfortable' | 'compact'
