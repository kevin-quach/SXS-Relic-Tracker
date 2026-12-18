<script setup>
/**
 * One relic series card: its header, then its rows as cards (SeriesRow) or, in Table view on a wide screen, a
 * table (SeriesTable) with sticky stat names. overflow-clip (not hidden) keeps the rounded corners without
 * making the card a scroll box, which would stop those stat names sticking.
 */
import { computed } from 'vue';
import SeriesHeader from './SeriesHeader.vue';
import SeriesRow from './SeriesRow.vue';
import SeriesTable from './SeriesTable.vue';
import { opensRarity } from './row-tones.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useWide } from '../../composables/useWide.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';

defineProps({
  series: { type: Object, required: true },
  rows: { type: Array, required: true },
});
const store = useTrackerStore();
const { flashing } = useSeriesJump();
const { wide } = useWide();
// Table view only on wide screens; narrower ones always get the card rows.
const tableView = computed(() => store.seriesView === 'table' && wide.value);
</script>

<template>
  <section :id="seriesAnchor(series.id)" class="card mt-2 overflow-clip sm:mt-3" :class="{ 'series-flash': flashing === series.id }">
    <SeriesHeader :series="series" :class="{ 'border-b border-line': rows.length }" />
    <SeriesTable v-if="tableView && rows.length" :series="series" :rows="rows" />
    <template v-else>
      <SeriesRow v-for="(row, i) in rows" :key="row" :series="series" :row="row" :badge="opensRarity(rows, i, store.data.rowType)" />
    </template>
  </section>
</template>
