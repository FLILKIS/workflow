<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'app' | 'public'
    to?: string
  }>(),
  { variant: 'app', to: '/' },
)
</script>

<template>
  <NuxtLink :to="to" class="app-logo" :class="`app-logo--${variant}`">WorkFlow</NuxtLink>
</template>

<style scoped>
.app-logo {
  color: var(--color-text);
  font-weight: 500;
  font-size: 14px;
  line-height: 20px;
  text-decoration: none;
  white-space: nowrap;
}

.app-logo:hover {
  color: #ffffff;
  text-decoration: none;
}

.app-logo--public {
  color: #ffffff;
  font-weight: 600;
  font-size: 20px;
  line-height: 28px;
}
</style>
