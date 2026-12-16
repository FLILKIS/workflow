<template>
  <div class="detail-skeleton" role="status" aria-live="polite" aria-busy="true">
    <p class="detail-skeleton__label">Загружаем заявку…</p>

    <div class="detail-skeleton__grid" aria-hidden="true">
      <div class="detail-skeleton__main">
        <section class="ds-card">
          <span class="ds-row ds-row--title" />
          <span class="ds-row" />
          <span class="ds-row" />
        </section>

        <section class="ds-card">
          <span class="ds-row ds-row--title" />
          <span v-for="n in 6" :key="`c-${n}`" class="ds-row" />
        </section>

        <section class="ds-card">
          <span class="ds-row ds-row--title" />
          <span v-for="n in 2" :key="`h-${n}`" class="ds-row" />
        </section>
      </div>

      <aside class="ds-card detail-skeleton__aside">
        <span class="ds-row ds-row--title" />
        <span v-for="n in 8" :key="`p-${n}`" class="ds-row" />
      </aside>
    </div>
  </div>
</template>

<style scoped>
.detail-skeleton {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-skeleton__label {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-soft);
}

.detail-skeleton__grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-skeleton__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.detail-skeleton__aside {
  width: 100%;
}

.ds-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.ds-row {
  display: block;
  width: 100%;
  height: 32px;
  border-radius: 2px;
  background: linear-gradient(
    90deg,
    var(--color-surface-2) 0%,
    #3a3578 50%,
    var(--color-surface-2) 100%
  );
  background-size: 200% 100%;
  animation: ds-shimmer 1.4s ease-in-out infinite;
}

.ds-row--title {
  width: 200px;
  max-width: 100%;
}

@keyframes ds-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (min-width: 1024px) {
  .detail-skeleton__grid {
    flex-direction: row;
    align-items: flex-start;
    gap: 24px;
  }

  .detail-skeleton__main {
    flex: 1 1 auto;
  }

  .detail-skeleton__aside {
    flex: 0 0 320px;
    width: 320px;
  }
}
</style>
