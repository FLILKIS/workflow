<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const statusCode = computed(() => props.error?.statusCode ?? 404)
const isForbidden = computed(() => statusCode.value === 403)

const title = computed(() => (isForbidden.value ? 'Доступ запрещён' : 'Страница не найдена'))
const description = computed(() =>
  isForbidden.value
    ? 'У вас нет прав для просмотра этого раздела. Вернитесь к заявкам или войдите под другой учётной записью.'
    : 'Проверьте адрес или вернитесь к заявкам.',
)

useHead({ title: () => `${statusCode.value} — ${title.value} — WorkFlow` })

function goBack(): void {
  clearError({ redirect: '/requests' })
}
</script>

<template>
  <div class="error-page">
    <div class="error-page__inner">
      <p class="error-page__code">{{ statusCode }}</p>
      <h1 class="error-page__title">{{ title }}</h1>
      <p class="error-page__text">{{ description }}</p>
      <UiButton variant="primary" @click="goBack">Вернуться к заявкам</UiButton>
    </div>
  </div>
</template>

<style scoped>
.error-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 16px;
  background: var(--gradient-canvas);
}

.error-page__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: 720px;
  padding: 64px;
  text-align: center;
  border-radius: var(--radius-sm);
}

.error-page__code {
  margin: 0;
  font-size: 32px;
  line-height: 40px;
  font-weight: 700;
  color: var(--color-link);
}

.error-page__title {
  margin: 0;
  font-size: 24px;
  line-height: 31px;
  font-weight: 700;
  color: var(--color-text);
}

.error-page__text {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

@media (min-width: 768px) {
  .error-page__inner {
    padding: 64px;
  }

  .error-page__title {
    font-size: 28px;
    line-height: 36px;
  }
}

@media (max-width: 479px) {
  .error-page__inner {
    padding: 40px 16px;
  }
}
</style>
