<script setup lang="ts">
useHead({
  title: 'Обзор — WorkFlow',
})

const { recent, stats, loading, errorInfo, errorText, retry } = useDashboard()
</script>

<template>
  <div class="page-container page-content">
    <header class="page-header">
      <h1 class="page-title">Обзор</h1>
      <p class="page-subtitle">Обзор работы поддержки</p>
    </header>

    <KpiGrid :stats="stats" />

    <section class="recent" aria-labelledby="recent-title">
      <h2 id="recent-title" class="section-title">Последние заявки</h2>

      <div class="recent__action">
        <UiButton variant="primary" to="/requests">Все заявки</UiButton>
      </div>

      <RequestSkeleton v-if="loading" :rows="3" label="Загружаем заявки…" />

      <UiStatePanel
        v-else-if="errorInfo && errorText"
        tone="error"
        :icon="errorInfo.kind === 'rate-limit' ? 'clock' : 'alert'"
        :title="errorText.title"
        :description="errorText.description"
      >
        <UiButton variant="primary" @click="retry">Повторить загрузку</UiButton>
      </UiStatePanel>

      <RequestList v-else-if="recent.length" :requests="recent" label="Последние заявки" />

      <UiStatePanel
        v-else
        icon="inbox"
        title="Заявок пока нет"
        description="Обращения появятся здесь после создания."
      >
        <UiButton variant="primary" to="/requests">Перейти к заявкам</UiButton>
      </UiStatePanel>
    </section>
  </div>
</template>

<style scoped>
.recent {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.recent__action {
  display: flex;
}
</style>
