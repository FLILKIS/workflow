<script setup lang="ts">
const route = useRoute()
const { user, userInitials } = useAuth()

const mobileOpen = ref(false)
const bellOpen = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const bellButton = ref<HTMLButtonElement | null>(null)
const headerRef = ref<HTMLElement | null>(null)

const navItems = [
  { label: 'Обзор', to: '/dashboard' },
  { label: 'Заявки', to: '/requests' },
]

const mobileItems = computed(() => [...navItems, { label: 'Профиль', to: '/profile' }])

function isActive(to: string): boolean {
  if (to === '/requests') return route.path === '/requests' || route.path.startsWith('/requests/')
  return route.path === to
}

function closeMobile(focusButton = true): void {
  mobileOpen.value = false
  if (focusButton) {
    nextTick(() => menuButton.value?.focus())
  }
}

function toggleMobile(): void {
  bellOpen.value = false
  mobileOpen.value = !mobileOpen.value
}

function toggleBell(): void {
  mobileOpen.value = false
  bellOpen.value = !bellOpen.value
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!headerRef.value?.contains(event.target as Node)) {
    mobileOpen.value = false
    bellOpen.value = false
  }
}

function onDocumentKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && bellOpen.value) {
    bellOpen.value = false
    bellButton.value?.focus()
  }
}

function onResize(): void {
  if (window.innerWidth >= 768) {
    mobileOpen.value = false
    bellOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onDocumentKeydown)
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeydown)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <header ref="headerRef" class="app-header">
    <div class="app-header__inner">
      <AppLogo to="/dashboard" variant="app" class="app-header__brand" />

      <nav class="app-header__nav" aria-label="Основная навигация">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="app-header__link"
          :class="{ 'is-active': isActive(item.to) }"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="app-header__actions">
        <div class="app-header__bell">
          <button
            ref="bellButton"
            type="button"
            class="app-header__icon-btn"
            :aria-expanded="bellOpen"
            aria-controls="header-notifications"
            aria-label="Уведомления"
            @click="toggleBell"
          >
            <UiIcon name="bell" :size="20" />
            <span class="app-header__bell-dot" aria-hidden="true" />
          </button>

          <div v-if="bellOpen" id="header-notifications" class="app-header__popover" role="status">
            <p class="app-header__popover-title">Уведомления</p>
            <p class="app-header__popover-text">Новых уведомлений нет</p>
          </div>
        </div>

        <NuxtLink
          to="/profile"
          class="app-header__profile"
          :aria-current="route.path === '/profile' ? 'page' : undefined"
          aria-label="Профиль"
        >
          <UiAvatar :initials="userInitials" :size="32" />
          <span class="app-header__role">{{ user.role }}</span>
        </NuxtLink>

        <button
          ref="menuButton"
          type="button"
          class="app-header__icon-btn app-header__burger"
          :aria-expanded="mobileOpen"
          aria-controls="app-mobile-menu"
          aria-label="Открыть меню"
          @click="toggleMobile"
        >
          <UiIcon name="menu" :size="20" />
        </button>
      </div>
    </div>

    <MobileMenu
      id="app-mobile-menu"
      :open="mobileOpen"
      :items="mobileItems"
      :active-path="route.path"
      aria-label="Мобильная навигация"
      @close="closeMobile"
    />
  </header>
</template>

<style scoped>
.app-header {
  position: relative;
  z-index: 50;
}

.app-header__inner {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  max-width: var(--content-max);
  min-height: var(--header-height);
  margin: 0 auto;
  padding: 24px var(--page-pad);
}

.app-header__brand {
  flex: 1 1 auto;
}

.app-header__nav {
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-header__link {
  position: relative;
  color: var(--color-text);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  padding: 4px 0;
  transition: color 0.16s ease;
}

.app-header__link:hover {
  color: #ffffff;
  text-decoration: none;
}

.app-header__link.is-active {
  color: #ffffff;
}

.app-header__link.is-active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 2px;
  border-radius: 2px;
  background: var(--gradient-primary);
}

.app-header__link:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: 4px;
  border-radius: 2px;
}

.app-header__actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-header__bell {
  position: relative;
  display: flex;
}

.app-header__icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin: -8px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-soft);
  transition:
    background-color 0.16s ease,
    color 0.16s ease;
}

.app-header__icon-btn:hover {
  background: var(--color-surface-3);
  color: var(--color-text);
}

.app-header__bell-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-primary-end);
  border: 1px solid var(--color-bg-top);
}

.app-header__popover {
  position: absolute;
  top: calc(100% + 18px);
  right: -8px;
  z-index: 55;
  width: 232px;
  padding: 14px 16px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: 0 18px 40px rgba(7, 6, 24, 0.55);
}

.app-header__popover-title {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.app-header__popover-text {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-soft);
}

.app-header__profile {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-soft);
  text-decoration: none;
  border-radius: var(--radius-full);
}

.app-header__profile:hover {
  text-decoration: none;
}

.app-header__profile:hover .app-header__role {
  color: var(--color-text);
}

.app-header__role {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
  white-space: nowrap;
}

.app-header__burger {
  display: none;
}

@media (max-width: 1023px) {
  .app-header__role {
    display: none;
  }
}

@media (max-width: 767px) {
  .app-header__nav {
    display: none;
  }

  .app-header__burger {
    display: inline-flex;
  }

  .app-header__actions {
    gap: 12px;
  }
}

@media (max-width: 379px) {
  .app-header__role {
    display: none;
  }
}
</style>
