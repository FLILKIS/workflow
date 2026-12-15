<template>
  <footer id="faq" class="app-footer">
    <div class="app-footer__inner">
      <p class="app-footer__copy">WorkFlow © 2026</p>
      <a class="app-footer__link" href="#how-it-works">Помощь · FAQ</a>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background: var(--color-footer);
}

.app-footer__inner {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 24px;
}

.app-footer__copy {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.app-footer__link {
  align-self: flex-start;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-link);
  text-decoration: none;
}

.app-footer__link:hover {
  text-decoration: underline;
}

@media (min-width: 768px) {
  .app-footer__inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .app-footer__link {
    align-self: auto;
  }
}
</style>
