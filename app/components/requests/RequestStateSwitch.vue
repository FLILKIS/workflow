<script setup lang="ts">
import type { DataScenario } from '~/types/request'

const props = defineProps<{ modelValue: DataScenario }>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: DataScenario): void
}>()

const options: { value: DataScenario; label: string }[] = [
  { value: 'ready', label: 'Обычный' },
  { value: 'loading', label: 'Загрузка' },
  { value: 'empty', label: 'Пустой' },
  { value: 'error', label: 'Ошибка' },
]

const currentIndex = computed(() => Math.max(0, options.findIndex((option) => option.value === props.modelValue)))

const optionEls = ref<HTMLButtonElement[]>([])

function setOptionEl(el: unknown, index: number): void {
  if (el) optionEls.value[index] = el as HTMLButtonElement
}

function select(value: DataScenario, focus = false): void {
  if (value !== props.modelValue) emit('update:modelValue', value)
  if (focus) {
    const index = options.findIndex((option) => option.value === value)
    nextTick(() => optionEls.value[index]?.focus())
  }
}

function onKeydown(event: KeyboardEvent): void {
  const count = options.length
  let next = -1

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      next = (currentIndex.value + 1) % count
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      next = (currentIndex.value - 1 + count) % count
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = count - 1
      break
  }

  if (next >= 0) {
    event.preventDefault()
    const option = options[next]
    if (option) select(option.value, true)
  }
}
</script>

<template>
  <div class="state-switch">
    <span id="scenario-label" class="state-switch__label">Сценарий данных</span>
    <div class="state-switch__group" role="radiogroup" aria-labelledby="scenario-label" @keydown="onKeydown">
      <button
        v-for="(option, index) in options"
        :key="option.value"
        :ref="(el) => setOptionEl(el, index)"
        type="button"
        role="radio"
        class="state-switch__btn"
        :class="{ 'is-checked': option.value === modelValue }"
        :aria-checked="option.value === modelValue"
        :tabindex="index === currentIndex ? 0 : -1"
        @click="select(option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.state-switch {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.state-switch__label {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.state-switch__group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.state-switch__btn {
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

.state-switch__btn:hover {
  background: var(--color-surface-2);
  color: var(--color-text);
}

.state-switch__btn.is-checked {
  border-color: var(--color-border-strong);
  background: var(--color-surface-2);
  color: var(--color-text);
}

.state-switch__btn:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: 2px;
}
</style>
