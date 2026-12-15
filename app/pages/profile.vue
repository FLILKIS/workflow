<script setup lang="ts">
import type { Density } from '~/types/request'

useHead({
  title: 'Профиль — WorkFlow',
})

const { user, userInitials, update, logout } = useAuth()
const { density, setDensity } = useDensity()

const name = ref(user.value.name)
const email = ref(user.value.email)
const errors = reactive({ name: '', email: '' })
const saving = ref(false)
const saved = ref(false)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const dirty = computed(() => name.value.trim() !== user.value.name || email.value.trim() !== user.value.email)

const densityOptions = [
  { value: 'comfortable', label: 'Комфортная' },
  { value: 'compact', label: 'Компактная' },
]

const densityModel = computed<string>({
  get: () => density.value,
  set: (value) => setDensity(value === 'compact' ? 'compact' : 'comfortable'),
})

watch([name, email], () => {
  saved.value = false
  errors.name = ''
  errors.email = ''
})

async function save(): Promise<void> {
  saved.value = false
  errors.name = ''
  errors.email = ''

  const nextName = name.value.trim()
  const nextEmail = email.value.trim()

  if (!nextName) errors.name = 'Укажите имя'
  if (!nextEmail) errors.email = 'Укажите электронную почту'
  else if (!EMAIL_RE.test(nextEmail)) errors.email = 'Проверьте формат адреса'

  if (errors.name || errors.email) return

  saving.value = true
  await new Promise((resolve) => setTimeout(resolve, 450))
  update({ name: nextName, email: nextEmail })
  name.value = nextName
  email.value = nextEmail
  saving.value = false
  saved.value = true
}

async function onLogout(): Promise<void> {
  logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="page-container page-content">
    <header class="page-header">
      <h1 class="page-title">Профиль</h1>
      <p class="page-subtitle">Ваши данные и настройки интерфейса</p>
    </header>

    <section class="card profile-card" aria-labelledby="profile-data-title">
      <h2 id="profile-data-title" class="sr-only">Данные профиля</h2>

      <UiAvatar :initials="userInitials" :size="32" />

      <form class="profile-form" novalidate @submit.prevent="save">
        <UiField
          v-model="name"
          label="Имя"
          autocomplete="name"
          :error="errors.name"
          class="profile-field"
        />
        <UiField
          v-model="email"
          label="Электронная почта"
          type="email"
          autocomplete="email"
          :error="errors.email"
          class="profile-field"
        />

        <p class="profile-card__role">Роль: {{ user.role.toLowerCase() }}</p>

        <div class="profile-card__actions">
          <UiButton type="submit" :disabled="!dirty || saving" :loading="saving">
            Сохранить изменения
          </UiButton>
          <span v-if="saved" class="profile-card__saved" role="status">Изменения сохранены</span>
        </div>
      </form>
    </section>

    <section class="card profile-card" aria-labelledby="profile-settings-title">
      <h2 id="profile-settings-title" class="card__title">Настройки интерфейса</h2>
      <UiSelect
        v-model="densityModel"
        label="Плотность списка"
        :options="densityOptions"
        class="profile-field"
      />
    </section>

    <div class="profile-logout">
      <UiButton variant="secondary" @click="onLogout">Выйти из аккаунта</UiButton>
    </div>
  </div>
</template>

<style scoped>
.profile-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.profile-field {
  width: 100%;
  max-width: 480px;
}

.profile-card__role {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

.profile-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.profile-card__saved {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--status-resolved-fg);
}

.profile-logout {
  display: flex;
}
</style>
