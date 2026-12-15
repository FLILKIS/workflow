<script setup lang="ts">
import type { RequestPriority } from '~/types/request'
import { REQUEST_PRIORITIES } from '~/types/request'
import { PRIORITY_META } from '~/utils/request-meta'
import { ASSIGNEES } from '~/data/requests'

const route = useRoute()
const { user } = useAuth()

const id = computed(() => decodeURIComponent(String(route.params.id ?? '')).replace(/^#/, '').trim())
const { request, pending, error, assignExecutor, setPriority, addComment, retry, simulateError } =
  useRequestDetail(id)

const assignModalOpen = ref(false)
const commentSubmitting = ref(false)

const assigneeOptions = computed(() => [
  { value: '', label: 'Не назначен' },
  ...ASSIGNEES.map((name) => ({ value: name, label: name })),
])

const priorityOptions = REQUEST_PRIORITIES.map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}))

useHead({
  title: computed(() => {
    if (request.value) return `${request.value.title} — WorkFlow`
    if (pending.value) return 'Загрузка заявки — WorkFlow'
    return 'Заявка не найдена — WorkFlow'
  }),
})

function onAssigneeSelect(value: string): void {
  assignExecutor(value || null)
}

function onPrioritySelect(value: string): void {
  setPriority(value as RequestPriority)
}

function onAssign(value: string | null): void {
  assignExecutor(value)
}

function onCommentSubmit(text: string): void {
  commentSubmitting.value = true
  setTimeout(() => {
    addComment(text, user.value.name)
    commentSubmitting.value = false
  }, 350)
}
</script>

<template>
  <div class="page-container page-content">
    <UiButton variant="ghost" to="/requests" class="detail__back">← К списку заявок</UiButton>

    <!-- Загрузка -->
    <div v-if="pending && !request" class="detail-skeleton" role="status" aria-live="polite" aria-busy="true">
      <p class="detail-skeleton__label">Загружаем заявку…</p>
      <div class="skeleton-block detail-skeleton__title" />
      <div class="skeleton-block detail-skeleton__meta" />
      <div class="detail-skeleton__grid">
        <div class="skeleton-block detail-skeleton__card" />
        <div class="skeleton-block detail-skeleton__aside" />
      </div>
    </div>

    <!-- Ошибка загрузки -->
    <UiStatePanel
      v-else-if="error && !request"
      tone="error"
      icon="alert"
      :title="error.title"
      :description="error.detail"
    >
      <UiButton v-if="error.retriable" variant="primary" @click="retry()">Повторить загрузку</UiButton>
      <UiButton v-else variant="primary" to="/requests">К списку заявок</UiButton>
    </UiStatePanel>

    <!-- Заявка не найдена -->
    <UiStatePanel
      v-else-if="!request"
      icon="search"
      title="Заявка не найдена"
      description="Возможно, заявка удалена или ссылка устарела. Проверьте номер заявки."
    >
      <UiButton variant="primary" to="/requests">К списку заявок</UiButton>
    </UiStatePanel>

    <!-- Карточка заявки -->
    <template v-else>
      <header class="detail-header">
        <h1 class="detail-header__title">{{ request.title }}</h1>
        <p class="detail-header__meta">#{{ request.id }} · Создана {{ formatCreatedAt(request.createdAt) }}</p>
        <div class="detail-header__badges">
          <RequestStatusBadge :status="request.status" />
          <RequestPriorityBadge :priority="request.priority" />
        </div>
      </header>

      <div class="detail-grid">
        <div class="detail-main">
          <section class="card detail-card" aria-labelledby="desc-title">
            <h2 id="desc-title" class="card__title">Описание проблемы</h2>
            <p class="detail-card__text">{{ request.description }}</p>
          </section>

          <section class="card detail-card" aria-label="Комментарии">
            <RequestComments
              :comments="request.comments"
              :submitting="commentSubmitting"
              @submit="onCommentSubmit"
            />
          </section>

          <section class="card detail-card" aria-labelledby="history-title">
            <h2 id="history-title" class="card__title">История заявки</h2>
            <RequestTimeline :items="request.timeline" />
          </section>
        </div>

        <aside class="card detail-aside" aria-labelledby="params-title">
          <h2 id="params-title" class="card__title">Параметры</h2>

          <dl class="detail-params">
            <div class="detail-params__item">
              <dt class="detail-params__label">Клиент</dt>
              <dd class="detail-params__value">{{ request.client }}</dd>
            </div>
            <div class="detail-params__item">
              <dt class="detail-params__label">Категория</dt>
              <dd class="detail-params__value">{{ request.category }}</dd>
            </div>
          </dl>

          <UiSelect
            label="Исполнитель"
            :model-value="request.assignee ?? ''"
            :options="assigneeOptions"
            @update:model-value="onAssigneeSelect"
          />

          <UiSelect
            label="Приоритет"
            :model-value="request.priority"
            :options="priorityOptions"
            @update:model-value="onPrioritySelect"
          />

          <div class="detail-params__item">
            <p class="detail-params__label">Срок решения</p>
            <p class="detail-params__due" :class="{ 'is-overdue': isOverdue(request.dueDate, request.status) }">
              {{ formatDueDate(request.dueDate) }}<template v-if="isOverdue(request.dueDate, request.status)"> · просрочено</template>
            </p>
          </div>

          <UiButton variant="primary" block @click="assignModalOpen = true">Назначить исполнителя</UiButton>
        </aside>
      </div>

      <AssignExecutorModal
        v-model:open="assignModalOpen"
        :current="request.assignee"
        :options="ASSIGNEES"
        @assign="onAssign"
      />

      <div class="detail-debug">
        <span>Проверка ошибок:</span>
        <button type="button" @click="simulateError('429')">429</button>
        <button type="button" @click="simulateError('500')">500</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.detail__back {
  align-self: flex-start;
}

.detail-header {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-header__title {
  margin: 0;
  font-size: 24px;
  line-height: 31px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.detail-header__meta {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: var(--color-text-soft);
}

.detail-header__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.detail-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.detail-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-card__text {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text);
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.detail-aside {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-params {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0;
}

.detail-params__item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
}

.detail-params__label {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  color: var(--color-text-soft);
}

.detail-params__value {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--color-text);
}

.detail-params__due {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--color-link);
}

.detail-params__due.is-overdue {
  color: var(--priority-critical);
}

/* Скелетон загрузки */
.detail-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-skeleton__label {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

.skeleton-block {
  border-radius: var(--radius-sm);
  background: linear-gradient(
    90deg,
    var(--color-surface) 0%,
    var(--color-surface-2) 50%,
    var(--color-surface) 100%
  );
  background-size: 200% 100%;
  animation: detail-skeleton-shimmer 1.4s ease-in-out infinite;
}

.detail-skeleton__title {
  width: min(520px, 80%);
  height: 36px;
}

.detail-skeleton__meta {
  width: min(280px, 60%);
  height: 20px;
}

.detail-skeleton__grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-skeleton__card {
  height: 320px;
  border: 1px solid var(--color-border);
}

.detail-skeleton__aside {
  height: 200px;
  border: 1px solid var(--color-border);
}

@keyframes detail-skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (min-width: 768px) {
  .detail-header__title {
    font-size: 28px;
    line-height: 36px;
  }
}

@media (min-width: 1024px) {
  .detail-grid {
    flex-direction: row;
    align-items: flex-start;
    gap: 24px;
  }

  .detail-main {
    flex: 1 1 auto;
  }

  .detail-aside {
    flex: 0 0 320px;
    width: 320px;
  }

  .detail-skeleton__grid {
    flex-direction: row;
    align-items: flex-start;
  }

  .detail-skeleton__card {
    flex: 1 1 auto;
  }

  .detail-skeleton__aside {
    flex: 0 0 320px;
    width: 320px;
  }
}

.detail-debug {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 11px;
  line-height: 16px;
  color: var(--color-text-soft);
  opacity: 0.7;
}

.detail-debug button {
  padding: 2px 8px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-soft);
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}

.detail-debug button:hover {
  color: var(--color-text);
  background: var(--color-surface-2);
}
</style>
