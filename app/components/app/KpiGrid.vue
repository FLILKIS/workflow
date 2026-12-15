<script setup lang="ts">
import type { KpiStat } from '~/types/request'

defineProps<{
  stats: KpiStat[]
}>()
</script>

<template>
  <div class="kpi-grid" role="list" aria-label="Показатели работы поддержки">
    <KpiCard
      v-for="stat in stats"
      :key="stat.key"
      role="listitem"
      :label="stat.label"
      :value="stat.value"
      :caption="stat.caption"
    />
  </div>
</template>

<style scoped>
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (min-width: 768px) {
  .kpi-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
