<script setup lang="ts">
import { useId } from 'vue'

export interface SelectOption {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: SelectOption[]
    label?: string
    placeholder?: string
    disabled?: boolean
    hideChevron?: boolean
  }>(),
  { placeholder: 'Выберите значение' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const uid = useId()
const triggerId = `${uid}-trigger`
const listboxId = `${uid}-listbox`
const labelId = `${uid}-label`
const optionId = (index: number) => `${uid}-option-${index}`

const open = ref(false)
const activeIndex = ref(-1)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const listboxRef = ref<HTMLUListElement | null>(null)

const selectedIndex = computed(() => props.options.findIndex((option) => option.value === props.modelValue))
const selectedLabel = computed(() => props.options[selectedIndex.value]?.label ?? props.placeholder)

function scrollActiveIntoView(): void {
  if (activeIndex.value < 0 || typeof document === 'undefined') return
  const el = document.getElementById(optionId(activeIndex.value))
  el?.scrollIntoView({ block: 'nearest' })
}

function openList(startIndex?: number): void {
  if (props.disabled) return
  open.value = true
  activeIndex.value = startIndex ?? (selectedIndex.value >= 0 ? selectedIndex.value : 0)
  nextTick(scrollActiveIntoView)
}

function closeList(restoreFocus = false): void {
  open.value = false
  activeIndex.value = -1
  if (restoreFocus) triggerRef.value?.focus()
}

function selectIndex(index: number): void {
  const option = props.options[index]
  if (!option) return
  if (option.value !== props.modelValue) {
    emit('update:modelValue', option.value)
    emit('change', option.value)
  }
  closeList(true)
}

function move(delta: number): void {
  const count = props.options.length
  if (!count) return
  activeIndex.value = (activeIndex.value + delta + count) % count
  nextTick(scrollActiveIntoView)
}

function toggle(): void {
  if (open.value) closeList()
  else openList()
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!open.value) openList(selectedIndex.value >= 0 ? selectedIndex.value : 0)
      else move(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      if (!open.value) openList(selectedIndex.value >= 0 ? selectedIndex.value : props.options.length - 1)
      else move(-1)
      break
    case 'Home':
      if (open.value) {
        event.preventDefault()
        activeIndex.value = 0
        nextTick(scrollActiveIntoView)
      }
      break
    case 'End':
      if (open.value) {
        event.preventDefault()
        activeIndex.value = props.options.length - 1
        nextTick(scrollActiveIntoView)
      }
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (!open.value) openList()
      else selectIndex(activeIndex.value)
      break
    case 'Escape':
      if (open.value) {
        event.preventDefault()
        event.stopPropagation()
        closeList()
      }
      break
    case 'Tab':
      if (open.value) closeList()
      break
  }
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (open.value && rootRef.value && !rootRef.value.contains(event.target as Node)) {
    closeList()
  }
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown))
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
})

watch(
  () => props.disabled,
  (value) => {
    if (value) closeList()
  },
)
</script>

<template>
  <div ref="rootRef" class="ui-select" :class="{ 'ui-select--open': open, 'ui-select--disabled': disabled }">
    <span v-if="label" :id="labelId" class="ui-select__label">{{ label }}</span>

    <button
      :id="triggerId"
      ref="triggerRef"
      type="button"
      class="ui-select__trigger"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listboxId"
      :aria-labelledby="label ? `${labelId} ${triggerId}` : undefined"
      :aria-activedescendant="open && activeIndex >= 0 ? optionId(activeIndex) : undefined"
      :disabled="disabled"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <span class="ui-select__value">{{ selectedLabel }}</span>
      <UiIcon v-if="!hideChevron" name="chevron-down" :size="16" class="ui-select__chevron" />
    </button>

    <ul
      v-show="open"
      :id="listboxId"
      ref="listboxRef"
      class="ui-select__list"
      role="listbox"
      :aria-labelledby="label ? labelId : undefined"
      tabindex="-1"
    >
      <li
        v-for="(option, index) in options"
        :id="optionId(index)"
        :key="option.value"
        role="option"
        class="ui-select__option"
        :class="{ 'is-active': index === activeIndex, 'is-selected': option.value === modelValue }"
        :aria-selected="option.value === modelValue"
        @mouseenter="activeIndex = index"
        @mousedown.prevent
        @click="selectIndex(index)"
      >
        <span class="ui-select__option-label">{{ option.label }}</span>
        <UiIcon v-if="option.value === modelValue" name="check" :size="16" class="ui-select__check" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ui-select {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.ui-select__label {
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.ui-select__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  height: 50px;
  padding: 0 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  text-align: left;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease,
    background-color 0.16s ease;
}

.ui-select__trigger:hover:not(:disabled) {
  border-color: var(--color-border-strong);
}

.ui-select__trigger:focus-visible,
.ui-select--open .ui-select__trigger {
  outline: none;
  border-color: var(--color-link);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.18);
}

.ui-select__trigger:disabled {
  background: var(--color-surface-2);
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.ui-select__value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ui-select__chevron {
  color: var(--color-text-soft);
  transition: transform 0.16s ease;
}

.ui-select--open .ui-select__chevron {
  transform: rotate(180deg);
}

.ui-select__list {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 40;
  max-height: 264px;
  padding: 6px;
  overflow-y: auto;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);
  box-shadow: 0 12px 32px rgba(10, 8, 30, 0.55);
}

.ui-select__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 36px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  cursor: pointer;
}

.ui-select__option.is-active {
  background: rgba(99, 91, 255, 0.28);
}

.ui-select__option.is-selected {
  color: var(--color-link);
}

.ui-select__check {
  color: var(--color-link);
}
</style>
