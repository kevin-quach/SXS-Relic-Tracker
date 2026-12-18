<script setup>
import { computed } from 'vue';
import SeriesRow from './SeriesRow.vue';
import SeriesTable from './SeriesTable.vue';
import { useWide } from '../../composables/useWide.js';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { regionLabel } from '../../data/index.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';

const props = defineProps({
  series: { type: Object, required: true },
  rows: { type: Array, required: true },
});
const store = useTrackerStore();
const { flashing } = useSeriesJump();
const { wide } = useWide();
// Table view only on wide screens; narrower ones always get the card rows.
const tableView = computed(() => store.seriesView === 'table' && wide.value);

const where = computed(() => regionLabel(store.data, props.series));
const off = computed(() => store.isExcluded(props.series.id));
const counted = computed({
  get: () => !off.value,
  set: (v) => store.setSeriesCounted(props.series.id, v),
});
const p = computed(() => store.totals.series[props.series.id]);
const progress = computed(() => {
  if (p.value.total) return `${p.value.have} / ${p.value.total}`;
  if (off.value) return 'Not counted';
  return store.state.sb ? 'No boxes' : 'Set bonuses off';
});
const done = computed(() => p.value.total > 0 && p.value.have === p.value.total);
</script>

<template>
  <section :id="seriesAnchor(series.id)" class="card mt-3 overflow-hidden" :class="{ 'series-flash': flashing === series.id }">
    <h2 class="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3" :class="{ 'border-b border-line': rows.length }">
      <span class="text-xl" :class="{ 'text-muted': off }">{{ series.name }}</span>
      <span v-if="series.note" class="font-sans text-sm font-medium text-muted">{{ series.note }}</span>
      <span
        class="ml-auto rounded-full px-2 py-0.5 font-mono text-xs font-medium"
        :class="done ? 'bg-accent-wash text-accent' : 'text-muted'"
      >
        {{ progress }}
      </span>
      <ToggleSwitch v-model="counted" size="sm" :aria-label="`Include ${series.name}, ${where}, in the totals`" />
    </h2>
    <SeriesTable v-if="tableView && rows.length" :series="series" :rows="rows" />
    <template v-else>
      <SeriesRow v-for="row in rows" :key="row" :series="series" :row="row" />
    </template>
  </section>
</template>
