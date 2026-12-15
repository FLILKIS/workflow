<template>
  <div class="layout-public">
    <slot />
  </div>
</template>

<style scoped>
.layout-public {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--gradient-canvas);
}
</style>
