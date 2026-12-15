<script setup lang="ts">
definePageMeta({ layout: 'public' })

useHead({
  title: 'Вход — WorkFlow',
})

const { login } = useAuth()

const email = ref('0000@mail.demo')
const password = ref('workflow-demo')
const emailError = ref('')
const passwordError = ref('')
const submitting = ref(false)
const notice = ref('')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(): boolean {
  emailError.value = ''
  passwordError.value = ''

  const mail = email.value.trim()
  if (!mail) emailError.value = 'Введите электронную почту'
  else if (!EMAIL_RE.test(mail)) emailError.value = 'Проверьте формат адреса'

  if (!password.value) passwordError.value = 'Введите пароль'
  else if (password.value.length < 6) passwordError.value = 'Пароль должен быть не короче 6 символов'

  return !emailError.value && !passwordError.value
}

async function onSubmit(): Promise<void> {
  notice.value = ''
  if (submitting.value) return
  if (!validate()) return

  submitting.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))
  login(email.value.trim())
  submitting.value = false
  await navigateTo('/dashboard')
}

function onRegister(): void {
  notice.value = 'Регистрация появится на следующем уровне. Для входа используйте демо-доступ из полей формы.'
}
</script>

<template>
  <div class="login-page">
    <header class="login-page__header">
      <AppLogo to="/" variant="public" />
    </header>

    <main class="login-page__main">
      <section class="login-card" aria-labelledby="login-title">
        <h1 id="login-title" class="login-card__title">С возвращением</h1>
        <p class="login-card__subtitle">Войдите для работы с заявками</p>

        <form class="login-card__form" novalidate @submit.prevent="onSubmit">
          <UiField
            v-model="email"
            label="Электронная почта"
            type="email"
            autocomplete="username"
            placeholder="0000@mail.demo"
            :error="emailError"
          />
          <UiField
            v-model="password"
            label="Пароль"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••••"
            :error="passwordError"
          />

          <div class="login-card__submit">
            <UiButton type="submit" class="login-card__submit-btn" :loading="submitting">Войти</UiButton>
          </div>

          <a href="#register" class="login-card__link" @click.prevent="onRegister">
            Нет аккаунта? Зарегистрироваться
          </a>

          <p v-if="notice" class="login-card__notice" role="status">{{ notice }}</p>
        </form>
      </section>

      <p class="login-page__demo">Демо-доступ: 0000@mail.demo · пароль не короче 6 символов</p>
    </main>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  flex-direction: column;
  flex: 1 0 auto;
}

.login-page__header {
  padding: 24px;
}

.login-page__main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  flex: 1 0 auto;
  padding: 64px var(--page-pad) 48px;
}

.login-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 440px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.login-card__title {
  margin: 0;
  font-size: 24px;
  line-height: 31px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.01em;
}

.login-card__subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: var(--color-text-soft);
}

.login-card__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-card__submit {
  display: flex;
}

.login-card__submit-btn {
  width: 100%;
}

.login-card__link {
  align-self: flex-start;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-link);
}

.login-card__notice {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface-2);
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-soft);
}

.login-page__demo {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-muted);
  text-align: center;
}

@media (min-width: 768px) {
  .login-card__title {
    font-size: 28px;
    line-height: 36px;
  }

  .login-card__submit-btn {
    width: auto;
  }
}
</style>
