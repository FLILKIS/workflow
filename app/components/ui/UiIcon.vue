<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string
    size?: number
  }>(),
  { size: 20 },
)

const ICONS: Record<string, string> = {
  bell: '<path d="M18 16v-5a6 6 0 1 0-12 0v5l-1.5 2h15L18 16Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  alert: '<path d="M12 4.5 3.5 19.5h17L12 4.5Z"/><path d="M12 10v4.5"/><path d="M12 17.2h.01"/>',
  'chevron-down': '<path d="m6 9.5 6 6 6-6"/>',
  'chevrons-up': '<path d="m6 10 6-5 6 5"/><path d="m6 15.5 6-5 6 5"/>',
  equals: '<path d="M8 9.5h8M8 14.5h8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  'arrow-left': '<path d="M19 12H5m6-6-6 6 6 6"/>',
  inbox:
    '<path d="M4 13.5 6.3 5h11.4L20 13.5V18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4.5Z"/><path d="M4 13.5h4.6l1 2.5h4.8l1-2.5H20"/>',
  dashboard:
    '<rect x="4" y="4" width="7" height="7" rx="1.2"/><rect x="13" y="4" width="7" height="7" rx="1.2"/><rect x="4" y="13" width="7" height="7" rx="1.2"/><rect x="13" y="13" width="7" height="7" rx="1.2"/>',
  requests: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8.5h6M9 12.5h6M9 16.5h4"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.9-3.3 3.6-5 7-5s6.1 1.7 7 5"/>',
  logout: '<path d="M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4"/><path d="m15 8 4 4-4 4M19 12H9"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>',
  tag: '<path d="M4 12.5V5a1 1 0 0 1 1-1h7.5l7 7.5a1.5 1.5 0 0 1 0 2.1l-5 5a1.5 1.5 0 0 1-2.1 0L4 12.5Z"/><circle cx="8.5" cy="8.5" r="1.1"/>',
  chart: '<path d="M4 20V5M4 20h16"/><path d="m7.5 15 4-4 3 3 5-6"/>',
  users:
    '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 6.3M17 15.3c2 .5 3.2 2 3.7 4.2"/>',
}

const markup = computed(() => ICONS[props.name] ?? '')
</script>

<template>
  <svg
    class="ui-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.67"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    v-html="markup"
  />
</template>

<style scoped>
.ui-icon {
  flex: 0 0 auto;
}
</style>
