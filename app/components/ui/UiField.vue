<script setup lang="ts">
import { useId } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label: string
    placeholder?: string
    type?: 'text' | 'email' | 'password' | 'search' | 'tel'
    as?: 'input' | 'textarea'
    rows?: number
    name?: string
    autocomplete?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    error?: string
    hint?: string
  }>(),
  { type: 'text', as: 'input', rows: 4 },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'blur'): void
  (e: 'keydown', event: KeyboardEvent): void
}>()

const uid = useId()
const fieldId = `${uid}-field`
const errorId = `${uid}-error`
const hintId = `${uid}-hint`

const describedBy = computed(() => {
  if (props.error) return errorId
  if (props.hint) return hintId
  return undefined
})

function onInput(event: Event) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="ui-field" :class="{ 'ui-field--error': !!error, 'ui-field--disabled': disabled }">
    <label class="ui-field__label" :for="fieldId">{{ label }}</label>

    <div class="ui-field__control-wrap">
      <textarea
        v-if="as === 'textarea'"
        :id="fieldId"
        class="ui-field__control ui-field__control--textarea"
        :value="modelValue"
        :name="name"
        :rows="rows"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        @input="onInput"
        @blur="emit('blur')"
        @keydown="emit('keydown', $event)"
      />
      <input
        v-else
        :id="fieldId"
        class="ui-field__control"
        :class="{ 'ui-field__control--with-suffix': !!$slots.suffix }"
        :value="modelValue"
        :type="type"
        :name="name"
        :autocomplete="autocomplete"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        @input="onInput"
        @blur="emit('blur')"
        @keydown="emit('keydown', $event)"
      />
      <div v-if="$slots.suffix" class="ui-field__suffix">
        <slot name="suffix" />
      </div>
    </div>

    <p v-if="error" :id="errorId" class="ui-field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="ui-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.ui-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.ui-field__label {
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.ui-field__control-wrap {
  position: relative;
  display: flex;
  width: 100%;
}

.ui-field__control {
  width: 100%;
  height: 50px;
  padding: 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease,
    background-color 0.16s ease;
}

.ui-field__control:hover:not(:disabled):not(:focus) {
  border-color: var(--color-border-strong);
}

.ui-field__control:focus {
  outline: none;
  border-color: var(--color-link);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.18);
}

.ui-field__control--with-suffix {
  padding-right: 44px;
}

.ui-field__control--textarea {
  height: auto;
  min-height: 112px;
  resize: vertical;
  line-height: 22px;
}

.ui-field__control:disabled {
  background: var(--color-surface-2);
  color: var(--color-text-muted);
  cursor: not-allowed;
  -webkit-text-fill-color: var(--color-text-muted);
}

.ui-field__control:read-only:not(:disabled) {
  color: var(--color-text-soft);
}

.ui-field__control:-webkit-autofill,
.ui-field__control:-webkit-autofill:hover,
.ui-field__control:-webkit-autofill:focus {
  -webkit-text-fill-color: var(--color-text);
  box-shadow: 0 0 0 1000px var(--color-surface) inset;
  caret-color: var(--color-text);
}

.ui-field--error .ui-field__control {
  border-color: var(--priority-critical);
}

.ui-field--error .ui-field__control:focus {
  box-shadow: 0 0 0 3px rgba(255, 145, 174, 0.18);
}

.ui-field__suffix {
  position: absolute;
  top: 0;
  right: 6px;
  bottom: 0;
  display: flex;
  align-items: center;
}

.ui-field__error {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--priority-critical);
}

.ui-field__hint {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 400;
  color: var(--color-text-soft);
}
</style>
