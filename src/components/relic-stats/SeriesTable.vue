<script setup>
/**
 * Table view of a relic series: one row per row type, one column per stat shown (in stats.json order, so the
 * columns line up from one relic series to the next). Cells are the same StatCell as the cards, without their stat
 * name; an empty cell shows a faint dash. The first column is the cards' neutral strip: each row's name in its
 * rarity's colour. The row of stat names stays at the top of the table: the base totals card above already names the
 * columns as you scroll. Only with that card hidden does it stick (below the site header when that shows:
 * --header-offset) while the table scrolls by.
 * With more stats than fit (store.tableFits), the columns are sized so whole ones fill the view (statColPx) and the table
 * is dragged sideways, together with the base totals card's stats and the other tables (useDragScroll's `shared`),
 * while the row names stay put (sticky). The stat names then don't stick at the top: the table is its own sideways
 * scroller, which a sticky header can't see past.
 */
import { computed, ref } from 'vue';
import StatCell from './StatCell.vue';
import { nameColor, nameText, rowLabel } from './row-names.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useDragScroll } from '../../composables/useDragScroll.js';
import { statColPx } from '../../composables/media.js';
import { useWidth } from '../../composables/useWidth.js';

defineProps({
  series: { type: Object, required: true },
  rows: { type: Array, required: true },
});
const store = useTrackerStore();
const type = (row) => store.data.rowType[row];

const overflow = computed(() => !store.tableFits);
const scroller = ref(null);
const { atEnd, handlers } = useDragScroll(scroller, {
  active: overflow,
  shared: true,
  // It settles on a stat column's start, just right of the row names.
  cells: () => scroller.value.querySelectorAll('tbody tr:first-child td'),
  inset: () => scroller.value.querySelector('tbody th')?.offsetWidth ?? 0,
});
// Only the right edge fades (where there's more): the row names at the left stay as they are.
// The row-name column (w-32, 8rem = 128px) is beside the stats.
const ROW_NAME_PX = 128;
const width = useWidth(scroller);
const minWidth = computed(() =>
  overflow.value ? `${ROW_NAME_PX + store.statsShown.length * statColPx(width.value - ROW_NAME_PX)}px` : undefined,
);
const pinned = computed(() => overflow.value && 'sticky left-0 z-2');
</script>

<template>
  <div
    ref="scroller"
    :class="overflow && ['touch-pan-y overflow-x-hidden select-none', { 'fade-end': !atEnd }]"
    data-series-scroller
    v-on="handlers"
  >
    <table class="w-full table-fixed border-collapse text-sm" :style="{ minWidth }" data-series-table>
      <colgroup>
        <col class="w-32" />
        <col v-for="stat in store.statsShown" :key="stat.key" />
      </colgroup>
      <thead
        class="bg-surface shadow-[inset_0_-1px_0_var(--color-line)]"
        :class="{ 'sticky top-(--header-offset) z-[5] transition-[top] duration-200 ease-out': store.totalsMode === 'hidden' && !overflow }"
        data-series-thead
      >
        <tr>
          <td class="bg-surface" :class="pinned" />
          <th
            v-for="stat in store.statsShown"
            :key="stat.key"
            scope="col"
            class="border-l border-line/60 px-1.5 py-2 text-center font-sans text-xs leading-tight font-semibold text-muted"
          >
            {{ stat.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, i) in rows"
          :key="row"
          class="border-b border-line last:border-b-0"
          :class="{ '[&>*]:opacity-40': !store.rowIncluded(series.id, row) }"
        >
          <th
            scope="row"
            class="border-r border-line bg-raised px-3 py-2 text-left leading-tight"
            :class="[nameText, pinned]"
            :style="nameColor(type(row).quality)"
            data-row-strip
          >
            {{ rowLabel(store.data, rows, i) }}
          </th>
          <td v-for="stat in store.statsShown" :key="stat.key" class="border-l border-line/60 px-1.5 py-2 align-middle">
            <StatCell bare :series="series" :row-type="type(row)" :stat="stat" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
