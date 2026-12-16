<script setup lang="ts">
import type { RequestPriority } from '~/types/request'
import { REQUEST_PRIORITIES } from '~/types/request'
import { PRIORITY_META } from '~/utils/request-meta'

const {
  request,
  loading,
  errorInfo,
  errorText,
  notFound,
  saving,
  actionError,
  commentError,
  assigneeSelectOptions,
  assignModalOptions,
  retry,
  assignExecutor,
  setPriority,
  addComment,
} = useRequestDetail()

const assignModalOpen = ref(false)

const priorityOptions = REQUEST_PRIORITIES.map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}))

const pageTitle = computed(() => {
  if (request.value) return `${request.value.title} — WorkFlow`
  if (loading.value) return 'Загрузка заявки — WorkFlow'
  if (notFound.value) return 'Заявка не найдена — WorkFlow'
  return 'Ошибка загрузки — WorkFlow'
})

useHead({ title: pageTitle })

const errorTitle = computed(() =>
  notFound.value ? 'Заявка не найдена' : (errorText.value?.title ?? 'Не удалось загрузить заявку'),
)

const errorDescription = computed(() =>
  notFound.value
    ? 'Возможно, заявка удалена или ссылка устарела. Проверьте номер заявки.'
    : (errorText.value?.description ?? 'Проверьте соединение и повторите загрузку.'),
)

const errorIcon = computed(() => {
  if (notFound.value) return 'search'
  return errorInfo.value?.kind === 'rate-limit' ? 'clock' : 'alert'
})

function onAssigneeSelect(value: string): void {
  void assignExecutor(value || null)
}

function onPrioritySelect(value: string): void {
  void setPriority(value as RequestPriority)
}

function onAssign(value: string | null): void {
  void assignExecutor(value)
}

async function onCommentSubmit(text: string): Promise<void> {
  await addComment(text)
}
</script>

<template>
  <div class="page-container page-content">
    <UiButton variant="ghost" to="/requests" class="detail__back">← К списку заявок</UiButton>

    <!-- Загрузка: skeleton по макету «Карточка заявки · Загрузка» -->
    <RequestDetailSkeleton v-if="loading" />

    <!-- Ошибка загрузки / 404 -->
    <UiStatePanel
      v-else-if="errorInfo"
      :tone="notFound ? 'default' : 'error'"
      :icon="errorIcon"
      :title="errorTitle"
      :description="errorDescription"
    >
      <UiButton v-if="notFound" variant="primary" to="/requests">К списку заявок</UiButton>
      <UiButton v-else variant="primary" @click="retry">Повторить загрузку</UiButton>
    </UiStatePanel>

    <!-- Карточка заявки -->
    <template v-else-if="request">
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
              :submitting="saving"
              :submit-error="commentError ?? undefined"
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
            :model-value="request.assigneeId ?? ''"
            :options="assigneeSelectOptions"
            :disabled="saving"
            @update:model-value="onAssigneeSelect"
          />

          <UiSelect
            label="Приоритет"
            :model-value="request.priority"
            :options="priorityOptions"
            :disabled="saving"
            @update:model-value="onPrioritySelect"
          />

          <div class="detail-params__item">
            <p class="detail-params__label">Срок решения</p>
            <p class="detail-params__due" :class="{ 'is-overdue': isOverdue(request.dueDate, request.status) }">
              {{ formatDueDate(request.dueDate) }}<template v-if="isOverdue(request.dueDate, request.status)"> · просрочено</template>
            </p>
          </div>

          <p v-if="actionError" class="detail-aside__error" role="alert">{{ actionError }}</p>

          <UiButton variant="primary" block :disabled="saving" @click="assignModalOpen = true">
            Назначить исполнителя
          </UiButton>
        </aside>
      </div>

      <AssignExecutorModal
        v-model:open="assignModalOpen"
        :current="request.assigneeId"
        :options="assignModalOptions"
        @assign="onAssign"
      />
    </template>

    <!-- Заявка не найдена (запасная ветка) -->
    <UiStatePanel
      v-else
      icon="search"
      title="Заявка не найдена"
      description="Возможно, заявка удалена или ссылка устарела. Проверьте номер заявки."
    >
      <UiButton variant="primary" to="/requests">К списку заявок</UiButton>
    </UiStatePanel>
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

.detail-aside__error {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--priority-critical);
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
}
</style>
