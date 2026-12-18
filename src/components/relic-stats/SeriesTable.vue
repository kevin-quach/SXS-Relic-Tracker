<script setup>
/**
 * Table view of a relic series: one row per row type, one column per stat (all 9, in stats.json order, so
 * the columns line up from one relic series to the next). Cells are the same StatCell as the cards, without
 * their stat name; an empty cell shows a faint dash. The row of stat names sticks below the stat totals card
 * (--totals-h, below the site header when it shows: --header-offset) while the table scrolls by.
 */
import StatCell from './StatCell.vue';
import RowLabel from './RowLabel.vue';
import { opensRarity, toneOf } from './row-tones.js';
import { useTrackerStore } from '../../stores/tracker.js';

defineProps({
  series: { type: Object, required: true },
  rows: { type: Array, required: true },
});
const store = useTrackerStore();
const type = (row) => store.data.rowType[row];
</script>

<template>
  <table class="w-full table-fixed border-collapse text-sm" data-series-table>
    <colgroup>
      <col class="w-32" />
      <col v-for="stat in store.data.stats" :key="stat.key" />
    </colgroup>
    <thead class="sticky top-[calc(var(--header-offset)+var(--totals-h))] z-[5] transition-[top] duration-200 ease-out bg-surface shadow-[inset_0_-1px_0_var(--color-line)]" data-series-thead>
      <tr>
        <td />
        <th
          v-for="stat in store.data.stats"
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
        :class="[toneOf(type(row)).row, { '[&>*]:opacity-40': !store.rowIncluded(series.id, row) }]"
      >
        <th scope="row" class="py-2 pr-2 pl-4 text-left font-normal">
          <RowLabel :row-type="type(row)" :badge="opensRarity(rows, i, store.data.rowType)" />
        </th>
        <td v-for="stat in store.data.stats" :key="stat.key" class="border-l border-line/60 px-1.5 py-2 align-middle">
          <StatCell bare :series="series" :row-type="type(row)" :stat="stat" />
        </td>
      </tr>
    </tbody>
  </table>
</template>
