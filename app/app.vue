<script setup lang="ts">
import faviconUrl from '~/assets/favicon.svg'

useHead({
  link: [{ rel: 'icon', type: 'image/svg+xml', href: faviconUrl }],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
