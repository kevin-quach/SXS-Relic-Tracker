<script setup>
import { computed } from 'vue';
import SeriesGroup from './SeriesGroup.vue';
import RegionHeading from './RegionHeading.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { regionsOf } from '../../data/index.js';

const store = useTrackerStore();

// Consecutive relic series of the same region(s) go under one banner. A section's switch covers all its
// relic series, including any hidden ones.
const sections = computed(() => {
  const out = [];
  for (const series of store.data.series) {
    const key = [].concat(series.region || []).join('+');
    if (out.at(-1)?.key !== key) out.push({ key, regions: regionsOf(store.data, series), ids: [], groups: [] });
    const sec = out.at(-1);
    sec.ids.push(series.id);
    // A relic series shows when it has rows to show, or when it is switched off (so it can be switched on
    // again), unless "Hide disabled" is on.
    const off = store.isExcluded(series.id);
    const rows = store.rowsToShow(series.id);
    if (off ? !store.hideDisabled : rows.length) sec.groups.push({ series, rows });
  }
  return out
    .map((sec, i) => ({ ...sec, key: `${i}-${sec.key}`, counted: sec.ids.some((id) => !store.isExcluded(id)) }))
    .filter((sec) => sec.groups.length);
});
</script>

<template>
  <div class="pb-24 min-[1360px]:pb-12">
    <div
      v-if="store.editMode"
      role="status"
      class="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-accent/40 bg-accent-wash px-4 py-3 text-sm text-accent"
    >
      <span class="flex-1">Editing box counts. Type how many boxes each cell should have (0–12).</span>
      <BaseButton variant="primary" @click="store.toggleEditMode()">Done</BaseButton>
    </div>
    <p v-if="!sections.length" class="card mt-4 px-5 py-8 text-center font-display text-xl text-muted">
      Every relic series is switched off. Turn off “Hide disabled” to see them.
    </p>
    <template v-for="sec in sections" :key="sec.key">
      <RegionHeading
        v-if="sec.regions.length"
        :regions="sec.regions"
        :counted="sec.counted"
        @update:counted="store.setManyCounted(sec.ids, $event)"
      />
      <SeriesGroup v-for="g in sec.groups" :key="g.series.id" :series="g.series" :rows="g.rows" />
    </template>
  </div>
</template>
