<script setup lang="ts">
import { useId } from 'vue'
import { ASSIGNEE_FULL_NAMES } from '~/data/requests'

interface Choice {
  value: string
  label: string
  hint: string
}

const props = defineProps<{
  open: boolean
  current: string | null
  options: string[]
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'assign', value: string | null): void
}>()

const UNASSIGNED = ''
const uid = useId()

const choices = computed<Choice[]>(() => [
  { value: UNASSIGNED, label: 'Не назначен', hint: 'Заявка останется в очереди' },
  ...props.options.map((name) => ({
    value: name,
    label: name,
    hint: ASSIGNEE_FULL_NAMES[name] ?? 'Исполнитель поддержки',
  })),
])

const selected = ref<string>(props.current ?? UNASSIGNED)
const radioEls = ref<HTMLButtonElement[]>([])

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) selected.value = props.current ?? UNASSIGNED
  },
)

const selectedIndex = computed(() =>
  Math.max(0, choices.value.findIndex((choice) => choice.value === selected.value)),
)

function setRadioEl(el: unknown, index: number): void {
  if (el) radioEls.value[index] = el as HTMLButtonElement
}

function choose(value: string, focus = false): void {
  selected.value = value
  if (focus) {
    const index = choices.value.findIndex((choice) => choice.value === value)
    nextTick(() => radioEls.value[index]?.focus())
  }
}

function onGroupKeydown(event: KeyboardEvent): void {
  const count = choices.value.length
  let next = -1

  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      next = (selectedIndex.value + 1) % count
      break
    case 'ArrowUp':
    case 'ArrowLeft':
      next = (selectedIndex.value - 1 + count) % count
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
    const choice = choices.value[next]
    if (choice) choose(choice.value, true)
  }
}

function confirm(): void {
  emit('assign', selected.value === UNASSIGNED ? null : selected.value)
  emit('update:open', false)
}
</script>

<template>
  <UiModal
    :open="open"
    title="Назначить исполнителя"
    description="Выберите сотрудника, который будет работать над заявкой."
    initial-focus="[role='radio'][aria-checked='true']"
    @update:open="emit('update:open', $event)"
  >
    <div class="assign" role="radiogroup" :aria-labelledby="`${uid}-label`" @keydown="onGroupKeydown">
      <span :id="`${uid}-label`" class="sr-only">Исполнитель</span>

      <button
        v-for="(choice, index) in choices"
        :key="choice.value || 'none'"
        :ref="(el) => setRadioEl(el, index)"
        type="button"
        role="radio"
        class="assign__option"
        :class="{ 'is-checked': selected === choice.value }"
        :aria-checked="selected === choice.value"
        :tabindex="index === selectedIndex ? 0 : -1"
        @click="choose(choice.value)"
      >
        <span class="assign__radio" aria-hidden="true" />
        <span class="assign__body">
          <span class="assign__name">{{ choice.label }}</span>
          <span class="assign__hint">{{ choice.hint }}</span>
        </span>
      </button>
    </div>

    <template #footer>
      <UiButton variant="ghost" @click="emit('update:open', false)">Отмена</UiButton>
      <UiButton variant="primary" @click="confirm">Назначить</UiButton>
    </template>
  </UiModal>
</template>

<style scoped>
.assign {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.assign__option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease;
}

.assign__option:hover {
  border-color: var(--color-border-strong);
  background: rgba(47, 42, 106, 0.5);
}

.assign__option.is-checked {
  border-color: var(--color-link);
  background: rgba(121, 206, 232, 0.08);
}

.assign__option:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: 2px;
}

.assign__radio {
  position: relative;
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: 50%;
  transition: border-color 0.16s ease;
}

.assign__option.is-checked .assign__radio {
  border-color: var(--color-link);
}

.assign__option.is-checked .assign__radio::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--color-link);
}

.assign__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.assign__name {
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--color-text);
}

.assign__hint {
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-soft);
}
</style>
