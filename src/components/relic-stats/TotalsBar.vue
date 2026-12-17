<script setup>
import StatTotal from './StatTotal.vue';
import { data } from '../../data/index.js';
</script>

<template>
  <div class="sticky top-0 z-10 bg-ground/85 py-2 backdrop-blur-md">
    <section
      aria-label="Stat totals"
      class="card grid grid-cols-3 gap-x-4 gap-y-3 px-4 py-3 sm:grid-cols-5 lg:grid-cols-[repeat(var(--stat-count),minmax(0,1fr))]"
      :style="{ '--stat-count': data.stats.length }"
    >
      <StatTotal v-for="stat in data.stats" :key="stat.key" :stat="stat" />
    </section>
  </div>
</template>
