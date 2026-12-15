<script setup lang="ts">
useHead({
  title: 'Обзор — WorkFlow',
})

const { requests, pending, error, stats, load } = useRequests()

onMounted(() => {
  load()
})

const recent = computed(() =>
  [...requests.value]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3),
)

const showSkeleton = computed(() => pending.value && recent.value.length === 0)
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

      <RequestSkeleton v-if="showSkeleton" :rows="3" label="Загружаем заявки…" />

      <UiStatePanel
        v-else-if="error && recent.length === 0"
        tone="error"
        icon="alert"
        title="Не удалось загрузить заявки"
        description="Сервис временно недоступен. Попробуйте ещё раз."
      >
        <UiButton variant="primary" @click="load()">Повторить загрузку</UiButton>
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
