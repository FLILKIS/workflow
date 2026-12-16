<script setup lang="ts">
import type { MockFailureCode } from '#shared/types/api'

withDefaults(
  defineProps<{
    disabled?: boolean
  }>(),
  { disabled: false },
)

const emit = defineEmits<{
  (e: 'fail', code: MockFailureCode): void
}>()
</script>

<template>
  <div class="failure-switch">
    <span id="api-failure-label" class="failure-switch__label">Проверка ошибок API</span>
    <div class="failure-switch__group" role="group" aria-labelledby="api-failure-label">
      <button
        type="button"
        class="failure-switch__btn"
        :disabled="disabled"
        title="Следующий запрос списка завершится ошибкой 500 — затем нажмите «Повторить загрузку»"
        @click="emit('fail', '500')"
      >
        Сбой 500
      </button>
      <button
        type="button"
        class="failure-switch__btn"
        :disabled="disabled"
        title="Следующий запрос списка завершится ошибкой 429 — затем нажмите «Повторить загрузку»"
        @click="emit('fail', '429')"
      >
        Лимит 429
      </button>
    </div>
  </div>
</template>

<style scoped>
.failure-switch {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.failure-switch__label {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.failure-switch__group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.failure-switch__btn {
  height: 28px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-soft);
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    border-color 0.16s ease;
}

.failure-switch__btn:hover:not(:disabled) {
  border-color: var(--color-border-strong);
  background: var(--color-surface-2);
  color: var(--color-text);
}

.failure-switch__btn:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: 2px;
}

.failure-switch__btn:disabled {
  color: var(--color-text-muted);
  cursor: not-allowed;
}
</style>
