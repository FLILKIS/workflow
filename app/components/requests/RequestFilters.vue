<script setup lang="ts">
import type { RequestFilterState, RequestPriority, RequestStatus, SortOption } from '~/types/request'
import { REQUEST_PRIORITIES, REQUEST_STATUSES } from '~/types/request'
import { PRIORITY_META, STATUS_META } from '~/utils/request-meta'

const props = withDefaults(
  defineProps<{
    modelValue: RequestFilterState
    assignees?: { value: string; label: string }[]
  }>(),
  { assignees: () => [] },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: RequestFilterState): void
}>()

function patch(partial: Partial<RequestFilterState>): void {
  emit('update:modelValue', { ...props.modelValue, ...partial })
}

const statusOptions = computed(() => [
  { value: 'all', label: 'Все статусы' },
  ...REQUEST_STATUSES.map((status) => ({ value: status, label: STATUS_META[status].label })),
])

const priorityOptions = computed(() => [
  { value: 'all', label: 'Все приоритеты' },
  ...REQUEST_PRIORITIES.map((priority) => ({ value: priority, label: PRIORITY_META[priority].label })),
])

const assigneeOptions = computed(() => {
  const options: { value: string; label: string }[] = [
    { value: 'all', label: 'Все заявки' },
    { value: 'none', label: 'Не назначен' },
    ...props.assignees,
  ]
  const current = props.modelValue.assignee
  if (current !== 'all' && current !== 'none' && !options.some((option) => option.value === current)) {
    options.push({ value: current, label: 'Загрузка…' })
  }
  return options
})

const sortOptions = [
  { value: 'new', label: 'Сначала новые' },
  { value: 'old', label: 'Сначала старые' },
  { value: 'priority', label: 'По приоритету' },
  { value: 'title', label: 'По названию' },
]

function setStatus(value: string): void {
  patch({ status: value as RequestStatus | 'all' })
}

function setPriority(value: string): void {
  patch({ priority: value as RequestPriority | 'all' })
}

function setAssignee(value: string): void {
  patch({ assignee: value })
}

function setSort(value: string): void {
  patch({ sort: value as SortOption })
}

function setSearch(value: string): void {
  patch({ search: value })
}
</script>

<template>
  <div class="request-filters" role="search" aria-label="Фильтры заявок">
    <UiField
      class="request-filters__search"
      label="Поиск"
      placeholder="Номер или название заявки"
      :model-value="modelValue.search"
      @update:model-value="setSearch"
    >
      <template #suffix>
        <button
          v-if="modelValue.search"
          type="button"
          class="request-filters__clear"
          aria-label="Очистить поиск"
          @click="setSearch('')"
        >
          <UiIcon name="x" :size="16" />
        </button>
      </template>
    </UiField>

    <UiSelect
      label="Статус"
      :model-value="modelValue.status"
      :options="statusOptions"
      @update:model-value="setStatus"
    />

    <UiSelect
      label="Приоритет"
      :model-value="modelValue.priority"
      :options="priorityOptions"
      @update:model-value="setPriority"
    />

    <UiSelect
      label="Назначение"
      :model-value="modelValue.assignee"
      :options="assigneeOptions"
      @update:model-value="setAssignee"
    />

    <UiSelect
      label="Сортировка"
      :model-value="modelValue.sort"
      :options="sortOptions"
      @update:model-value="setSort"
    />
  </div>
</template>

<style scoped>
.request-filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}

.request-filters__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-soft);
  transition:
    background-color 0.16s ease,
    color 0.16s ease;
}

.request-filters__clear:hover {
  background: var(--color-surface-2);
  color: var(--color-text);
}

@media (min-width: 768px) {
  .request-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .request-filters {
    grid-template-columns:
      minmax(0, 264fr) minmax(0, 180fr) minmax(0, 180fr)
      minmax(0, 212fr) minmax(0, 268fr);
  }
}
</style>
