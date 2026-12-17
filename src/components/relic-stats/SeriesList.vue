<script setup>
import { computed } from 'vue';
import SeriesGroup from './SeriesGroup.vue';
import RegionHeading from './RegionHeading.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { regionsOf } from '../../data/index.js';

const store = useTrackerStore();

// A series shows when it has rows to show, or when it is switched off (so it can be switched on again).
const groups = computed(() =>
  store.data.series
    .map((series) => ({ series, rows: store.rowsToShow(series.id) }))
    .filter((g) => g.rows.length || store.isExcluded(g.series.id)),
);
const shownRows = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0));

// Consecutive series of the same region(s) go under one heading.
const sections = computed(() => {
  const out = [];
  for (const g of groups.value) {
    const key = [].concat(g.series.region || []).join('+');
    if (out.at(-1)?.key !== key) out.push({ key, regions: regionsOf(store.data, g.series), groups: [] });
    out.at(-1).groups.push(g);
  }
  return out;
});
</script>

<template>
  <div class="pb-24 min-[1360px]:pb-12">
    <div
      v-if="store.editMode"
      role="status"
      class="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-blue/40 bg-blue-wash px-4 py-3 text-sm text-blue"
    >
      <span class="flex-1">Editing box counts. Type how many boxes each cell should have (0–12).</span>
      <BaseButton variant="primary" @click="store.toggleEditMode()">Done</BaseButton>
    </div>
    <p v-if="!shownRows" class="card mt-4 px-5 py-8 text-center font-display text-xl text-muted">
      Nothing missing in what you’re counting.
    </p>
    <template v-for="sec in sections" :key="sec.key">
      <RegionHeading v-if="sec.regions.length" :regions="sec.regions" />
      <SeriesGroup v-for="g in sec.groups" :key="g.series.id" :series="g.series" :rows="g.rows" />
    </template>
  </div>
</template>
