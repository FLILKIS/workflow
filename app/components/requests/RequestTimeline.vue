<script setup lang="ts">
import type { TimelineEntry } from '~/types/request'

defineProps<{
  items: TimelineEntry[]
}>()
</script>

<template>
  <ol class="timeline">
    <li v-for="item in items" :key="item.id" class="timeline__item">
      <span class="timeline__marker" aria-hidden="true">
        <span class="timeline__dot" />
      </span>
      <p class="timeline__text">
        <time class="timeline__time" :datetime="item.createdAt">{{ formatEventTime(item.createdAt) }}</time>
        <span>{{ item.text }}</span>
      </p>
    </li>
  </ol>
</template>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
}

.timeline__item {
  display: flex;
  gap: 10px;
  min-height: 28px;
}

.timeline__marker {
  position: relative;
  display: flex;
  justify-content: center;
  width: 16px;
  flex: 0 0 16px;
}

.timeline__dot {
  position: relative;
  z-index: 1;
  width: 7px;
  height: 7px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--color-link);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.16);
}

.timeline__item:not(:last-child) .timeline__marker::after {
  content: '';
  position: absolute;
  top: 16px;
  bottom: -2px;
  left: 50%;
  width: 1px;
  transform: translateX(-50%);
  background: var(--color-border);
}

.timeline__text {
  margin: 0;
  padding-bottom: 10px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.timeline__item:last-child .timeline__text {
  padding-bottom: 0;
}

.timeline__time {
  margin-right: 6px;
  color: var(--color-text-soft);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
