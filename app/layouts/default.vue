<template>
  <div class="layout-app">
    <a class="skip-link" href="#main-content">Перейти к содержимому</a>
    <AppHeader />
    <main id="main-content" class="layout-app__main" tabindex="-1">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.layout-app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--gradient-canvas);
}

.layout-app__main {
  flex: 1 0 auto;
  outline: none;
}
</style>
