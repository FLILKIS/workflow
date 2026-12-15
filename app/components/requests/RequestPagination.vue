<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    page: number
    pageSize: number
    total: number
  }>(),
  { pageSize: 12 },
)

const emit = defineEmits<{
  (e: 'update:page', value: number): void
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const pages = computed(() => Array.from({ length: totalPages.value }, (_, index) => index + 1))

const from = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.pageSize + 1))
const to = computed(() => Math.min(props.total, props.page * props.pageSize))

function go(target: number): void {
  const next = Math.min(Math.max(1, target), totalPages.value)
  if (next !== props.page) emit('update:page', next)
}
</script>

<template>
  <div class="pagination">
    <p class="pagination__info" aria-live="polite">
      Показано {{ from }}–{{ to }} из {{ total }}
    </p>

    <nav class="pagination__nav" aria-label="Постраничная навигация">
      <UiButton variant="secondary" :disabled="page <= 1" @click="go(page - 1)">Назад</UiButton>

      <UiButton
        v-for="item in pages"
        :key="item"
        :variant="item === page ? 'secondary' : 'ghost'"
        icon-only
        :aria-label="`Страница ${item}`"
        :aria-current="item === page ? 'page' : undefined"
        @click="go(item)"
      >
        {{ item }}
      </UiButton>

      <UiButton variant="secondary" :disabled="page >= totalPages" @click="go(page + 1)">Далее</UiButton>
    </nav>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.pagination__info {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.pagination__nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.pagination__nav :deep(.ui-btn--icon) {
  min-width: 40px;
  height: 40px;
  padding: 0 8px;
  font-variant-numeric: tabular-nums;
}
</style>
