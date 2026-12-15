<script setup lang="ts">
export interface MobileMenuItem {
  label: string
  to: string
}

const props = withDefaults(
  defineProps<{
    open: boolean
    items: MobileMenuItem[]
    ariaLabel?: string
    id?: string
    activePath?: string
  }>(),
  { ariaLabel: 'Мобильная навигация', activePath: '' },
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

const linkEls = ref<HTMLElement[]>([])

function setLinkEl(el: unknown, index: number): void {
  const node = (el as { $el?: HTMLElement } | null)?.$el ?? (el as HTMLElement | null)
  if (node) linkEls.value[index] = node
}

function focusItem(index: number): void {
  const count = props.items.length
  if (!count) return
  const next = (index + count) % count
  linkEls.value[next]?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      emit('close')
      break
    case 'ArrowDown': {
      event.preventDefault()
      const current = linkEls.value.findIndex((el) => el === document.activeElement)
      focusItem(current + 1)
      break
    }
    case 'ArrowUp': {
      event.preventDefault()
      const current = linkEls.value.findIndex((el) => el === document.activeElement)
      focusItem(current <= 0 ? linkEls.value.length - 1 : current - 1)
      break
    }
    case 'Home':
      event.preventDefault()
      focusItem(0)
      break
    case 'End':
      event.preventDefault()
      focusItem(linkEls.value.length - 1)
      break
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      linkEls.value = []
      await nextTick()
      focusItem(0)
    }
  },
)
</script>

<template>
  <nav v-if="open" :id="id" class="mobile-menu" :aria-label="ariaLabel" @keydown="onKeydown">
    <ul class="mobile-menu__list">
      <li v-for="(item, index) in items" :key="`${item.to}-${item.label}`">
        <NuxtLink
          :ref="(el) => setLinkEl(el, index)"
          :to="item.to"
          class="mobile-menu__link"
          :class="{ 'is-active': activePath === item.to }"
          :aria-current="activePath === item.to ? 'page' : undefined"
          @click="emit('close')"
        >
          {{ item.label }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.mobile-menu {
  position: absolute;
  top: 72px;
  left: var(--page-pad);
  right: var(--page-pad);
  z-index: 60;
  padding: 8px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: 0 18px 40px rgba(7, 6, 24, 0.55);
}

.mobile-menu__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mobile-menu__link {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

.mobile-menu__link:hover {
  background: var(--color-surface-2);
  text-decoration: none;
}

.mobile-menu__link.is-active {
  color: var(--color-link);
}

.mobile-menu__link:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: -2px;
}

@media (min-width: 768px) {
  .mobile-menu {
    display: none;
  }
}
</style>
