<script setup lang="ts">
import type { RequestComment } from '~/types/request'

const props = withDefaults(
  defineProps<{
    comments: RequestComment[]
    submitting?: boolean
    submitError?: string
  }>(),
  { submitting: false },
)

const emit = defineEmits<{
  (e: 'submit', text: string): void
}>()

const text = ref('')
const error = ref('')

const canSubmit = computed(() => text.value.trim().length > 0 && !props.submitting)

function onSubmit(): void {
  const value = text.value.trim()
  if (!value) {
    error.value = 'Введите текст комментария'
    return
  }
  if (props.submitting) return
  error.value = ''
  emit('submit', value)
  text.value = ''
}

function onFieldKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    onSubmit()
  }
}

watch(
  () => text.value,
  () => {
    if (error.value) error.value = ''
  },
)
</script>

<template>
  <div class="comments">
    <h2 class="card__title">Комментарии · {{ comments.length }}</h2>

    <div v-if="comments.length" class="comments__list">
      <article v-for="comment in comments" :key="comment.id" class="comments__item">
        <p class="comments__meta">
          {{ comment.author }} · <time :datetime="comment.createdAt">{{ formatEventTime(comment.createdAt) }}</time>
        </p>
        <p class="comments__text">{{ comment.text }}</p>
      </article>
    </div>
    <p v-else class="comments__empty">Комментариев пока нет. Оставьте первый комментарий.</p>

    <form class="comments__form" novalidate @submit.prevent="onSubmit">
      <UiField
        v-model="text"
        as="textarea"
        label="Ваш комментарий"
        placeholder="Напишите сообщение…"
        :rows="4"
        :disabled="submitting"
        :error="error"
        @keydown="onFieldKeydown"
      />
      <div class="comments__actions">
        <UiButton type="submit" :disabled="!canSubmit" :loading="submitting">Отправить комментарий</UiButton>
        <span class="comments__hint">Ctrl + Enter — отправить</span>
      </div>
      <p v-if="submitError" class="comments__submit-error" role="alert">{{ submitError }}</p>
    </form>
  </div>
</template>

<style scoped>
.comments {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comments__list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.comments__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.comments__meta {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  color: var(--color-text-soft);
}

.comments__text {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text);
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.comments__empty {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

.comments__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 4px;
}

.comments__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.comments__hint {
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-muted);
}

.comments__submit-error {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--priority-critical);
}
</style>
