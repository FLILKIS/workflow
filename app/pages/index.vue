<script setup lang="ts">
import heroRing from '~/assets/images/hero-ring.png'

definePageMeta({ layout: 'public' })

useHead({
  title: 'WorkFlow — поддержка, в которой ничего не теряется',
})

const steps = [
  { num: '01', title: 'Создайте заявку' },
  { num: '02', title: 'Назначьте исполнителя' },
  { num: '03', title: 'Подтвердите решение' },
]

const features = [
  { title: 'Все обращения рядом', text: 'Статусы, приоритеты и история общения.' },
  { title: 'Понятная ответственность', text: 'У каждой заявки есть исполнитель.' },
  { title: 'Контроль сроков', text: 'Сроки реакции и решения всегда видны.' },
]
</script>

<template>
  <div class="landing">
    <AppPublicHeader />

    <main id="main-content" class="landing__main">
      <section class="hero" aria-labelledby="hero-title">
        <div class="landing__container hero__inner">
          <div class="hero__row">
            <div class="hero__text">
              <p class="hero__eyebrow">Заявки · Команда · Результат</p>
              <h1 id="hero-title" class="hero__title">Поддержка, в которой ничего не теряется</h1>
              <p class="hero__lead">
                От первого обращения до решения — управляйте заявками, назначайте исполнителей и держите
                сроки под контролем.
              </p>
              <div class="hero__cta">
                <UiButton variant="primary" to="/login">Начать работу</UiButton>
              </div>
            </div>

            <div class="hero__art-wrap">
              <img
                class="hero__art"
                :src="heroRing"
                alt="Символ WorkFlow — разомкнутое кольцо из бирюзовых и фиолетовых граней"
                width="460"
                height="460"
              />
            </div>
          </div>

          <ol id="how-it-works" class="steps" aria-label="Как работает WorkFlow">
            <li v-for="step in steps" :key="step.num" class="steps__item">
              <span class="steps__num">{{ step.num }}</span>
              <span class="steps__title">{{ step.title }}</span>
            </li>
          </ol>
        </div>
      </section>

      <section id="features" class="features" aria-labelledby="features-title">
        <div class="landing__container features__inner">
          <h2 id="features-title" class="features__title">Одна система для всей команды</h2>
          <ul class="features__grid">
            <li v-for="feature in features" :key="feature.title" class="features__card">
              <h3 class="features__card-title">{{ feature.title }}</h3>
              <p class="features__card-text">{{ feature.text }}</p>
            </li>
          </ul>
        </div>
      </section>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.landing {
  display: flex;
  flex-direction: column;
  flex: 1 0 auto;
}

.landing__main {
  flex: 1 0 auto;
}

.landing__container {
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 0 var(--page-pad);
}

/* Hero */
.hero {
  background: var(--color-hero);
}

.hero__inner {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 64px;
  padding-bottom: 64px;
}

.hero__row {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hero__text {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

.hero__eyebrow {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #c8c3de;
}

.hero__title {
  margin: 0;
  font-size: 32px;
  line-height: 1.2;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.01em;
}

.hero__lead {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: #c8c3de;
}

.hero__cta {
  display: flex;
}

.hero__cta :deep(.ui-btn) {
  width: 100%;
}

.hero__art-wrap {
  display: flex;
  justify-content: center;
}

.hero__art {
  width: 100%;
  max-width: 328px;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: contain;
}

/* Шаги */
.steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.steps__item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 74px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--color-text);
}

.steps__num {
  color: var(--color-text-soft);
  font-variant-numeric: tabular-nums;
}

/* Возможности */
.features__inner {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 64px;
  padding-bottom: 64px;
}

.features__title {
  margin: 0;
  font-size: 24px;
  line-height: 31px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.01em;
}

.features__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.features__card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.features__card-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--color-text);
}

.features__card-text {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: var(--color-text-soft);
}

/* Планшет */
@media (min-width: 768px) {
  .hero__cta :deep(.ui-btn) {
    width: auto;
  }

  .hero__art {
    max-width: 360px;
  }

  .steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .steps__item {
    gap: 6px;
  }

  .features__title {
    font-size: 28px;
    line-height: 36px;
  }

  .features__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Десктоп */
@media (min-width: 1024px) {
  .hero__row {
    flex-direction: row;
    align-items: center;
    gap: 24px;
  }

  .hero__text {
    flex: 0 1 600px;
  }

  .hero__title {
    font-size: 52px;
    line-height: 1.2;
  }

  .hero__art-wrap {
    flex: 1 1 auto;
    justify-content: flex-end;
  }

  .hero__art {
    max-width: 460px;
  }
}
</style>
