<script setup>
/**
 * One relic series card: its header, then its rows as a list (SeriesRow, List view) or, in Table view on a wide screen, a
 * table (SeriesTable). Selecting the header folds the rows away (sliding shut: useCollapse), remembered per browser. overflow-clip (not hidden) keeps the rounded corners without
 * making the card a scroll box, which would stop those stat names sticking.
 */
import { computed } from 'vue';
import SeriesHeader from './SeriesHeader.vue';
import SeriesRow from './SeriesRow.vue';
import { wide } from '../../composables/media.js';
import { rowLabel } from './row-names.js';
import SeriesTable from './SeriesTable.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';
import { collapse } from '../../composables/useCollapse.js';

const props = defineProps({
  series: { type: Object, required: true },
  rows: { type: Array, required: true },
});
const store = useTrackerStore();
const { flashing } = useSeriesJump();
// Table view only on wide screens; narrower ones always get the list.
const tableView = computed(() => store.seriesView === 'table' && wide.value);
const open = computed(() => !store.isSeriesFolded(props.series.id));
</script>

<template>
  <section :id="seriesAnchor(series.id)" class="card overflow-clip" :class="{ 'series-flash': flashing === series.id }">
    <SeriesHeader :series="series" />
    <Transition :css="false" @enter="collapse.enter" @leave="collapse.leave">
      <div v-if="open && rows.length" class="border-t border-line" data-series-body>
        <SeriesTable v-if="tableView" :series="series" :rows="rows" />
        <template v-else>
          <SeriesRow v-for="(row, i) in rows" :key="row" :series="series" :row="row" :label="rowLabel(store.data, rows, i)" />
        </template>
      </div>
    </Transition>
  </section>
</template>
