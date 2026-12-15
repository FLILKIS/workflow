<script setup lang="ts">
const mobileOpen = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const headerRef = ref<HTMLElement | null>(null)

const navItems = [
  { label: 'Главная', to: '/' },
  { label: 'Статьи', to: '/#features' },
  { label: 'Помощь', to: '/#how-it-works' },
  { label: 'FAQ', to: '/#faq' },
]

const mobileItems = [...navItems, { label: 'Войти', to: '/login' }]

function closeMobile(focusButton = true): void {
  mobileOpen.value = false
  if (focusButton) {
    nextTick(() => menuButton.value?.focus())
  }
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!headerRef.value?.contains(event.target as Node)) {
    mobileOpen.value = false
  }
}

function onResize(): void {
  if (window.innerWidth >= 768) mobileOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <header ref="headerRef" class="public-header">
    <div class="public-header__inner">
      <AppLogo to="/" variant="public" />

      <nav class="public-header__nav" aria-label="Навигация по сайту">
        <NuxtLink v-for="item in navItems" :key="item.label" :to="item.to" class="public-header__link">
          {{ item.label }}
        </NuxtLink>
      </nav>

      <UiButton variant="secondary" to="/login" class="public-header__login">Войти</UiButton>

      <button
        ref="menuButton"
        type="button"
        class="public-header__burger"
        :aria-expanded="mobileOpen"
        aria-controls="public-mobile-menu"
        aria-label="Открыть меню"
        @click="mobileOpen = !mobileOpen"
      >
        <UiIcon name="menu" :size="20" />
      </button>
    </div>

    <MobileMenu
      id="public-mobile-menu"
      :open="mobileOpen"
      :items="mobileItems"
      aria-label="Мобильная навигация"
      @close="closeMobile"
    />
  </header>
</template>

<style scoped>
.public-header {
  position: relative;
  z-index: 50;
}

.public-header__inner {
  display: flex;
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: var(--content-max);
  min-height: 104px;
  margin: 0 auto;
  padding: 32px var(--page-pad);
}

.public-header__nav {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-left: auto;
}

.public-header__link {
  color: var(--color-text);
  font-family: var(--font-public);
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  text-decoration: none;
  white-space: nowrap;
  padding: 4px 0;
  transition: color 0.16s ease;
}

.public-header__link:hover {
  color: #ffffff;
  text-decoration: none;
}

.public-header__login {
  flex: 0 0 auto;
}

.public-header__burger {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-left: auto;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text-soft);
  transition:
    background-color 0.16s ease,
    color 0.16s ease;
}

.public-header__burger:hover {
  background: var(--color-surface-2);
  color: var(--color-text);
}

@media (max-width: 767px) {
  .public-header__inner {
    min-height: 104px;
    padding: 32px var(--page-pad);
    gap: 16px;
  }

  .public-header__nav,
  .public-header__login {
    display: none;
  }

  .public-header__burger {
    display: inline-flex;
  }
}
</style>
