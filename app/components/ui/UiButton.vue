<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost'
    to?: string
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    block?: boolean
    iconOnly?: boolean
    active?: boolean
    ariaLabel?: string
    ariaCurrent?: 'page' | 'step' | 'true' | undefined
  }>(),
  { variant: 'primary', type: 'button' },
)

const isLink = computed(() => Boolean(props.to) && !props.disabled)

const classes = computed(() => [
  `ui-btn--${props.variant}`,
  {
    'ui-btn--block': props.block,
    'ui-btn--icon': props.iconOnly,
    'ui-btn--loading': props.loading,
    'ui-btn--active': props.active,
  },
])
</script>

<template>
  <NuxtLink
    v-if="isLink"
    :to="to"
    class="ui-btn"
    :class="classes"
    :aria-label="ariaLabel"
    :aria-current="ariaCurrent"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true" />
    <slot />
  </NuxtLink>

  <button
    v-else
    class="ui-btn"
    :class="classes"
    :type="type"
    :disabled="disabled || loading"
    :aria-label="ariaLabel"
    :aria-current="ariaCurrent"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.ui-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease,
    filter 0.16s ease,
    transform 0.06s ease;
}

.ui-btn:hover {
  text-decoration: none;
}

.ui-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.ui-btn:focus-visible {
  outline: none;
  box-shadow:
    0 0 0 2px var(--color-bg-bottom),
    0 0 0 4px var(--color-link);
}

/* Primary */
.ui-btn--primary {
  background: var(--gradient-primary);
  color: #ffffff;
}

.ui-btn--primary:hover:not(:disabled) {
  filter: brightness(1.1);
  box-shadow: 0 6px 18px rgba(99, 91, 255, 0.35);
}

.ui-btn--primary:disabled,
.ui-btn--primary[aria-disabled='true'] {
  background: var(--color-surface-2);
  color: var(--color-text-muted);
  filter: none;
  box-shadow: none;
  cursor: not-allowed;
}

/* Secondary */
.ui-btn--secondary {
  background: var(--color-surface);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.ui-btn--secondary:hover:not(:disabled) {
  background: var(--color-surface-2);
}

.ui-btn--secondary:disabled {
  background: var(--color-surface-2);
  border-color: var(--color-border);
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.ui-btn--secondary.ui-btn--active {
  border-color: var(--color-link);
  color: #ffffff;
}

/* Ghost */
.ui-btn--ghost {
  background: transparent;
  color: var(--color-link);
}

.ui-btn--ghost:hover:not(:disabled) {
  background: var(--color-surface-3);
}

.ui-btn--ghost:disabled {
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.ui-btn--block {
  display: flex;
  width: 100%;
}

.ui-btn--icon {
  width: 40px;
  padding: 0;
}

.ui-btn--loading {
  pointer-events: none;
}

.ui-btn__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ui-btn-spin 0.7s linear infinite;
}

@keyframes ui-btn-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
