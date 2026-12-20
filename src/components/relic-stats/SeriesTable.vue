<script setup>
/**
 * Table view of a relic series: one row per row type, one column per stat (all 9, in stats.json order, so
 * the columns line up from one relic series to the next). Cells are the same StatCell as the cards, without
 * their stat name; an empty cell shows a faint dash. The first column is the cards' neutral strip: each row's
 * name in its rarity's colour. The row of stat names stays at the top of the table: the base totals card above
 * already names the columns as you scroll. Only with that card hidden does it stick (below the site header when
 * that shows: --header-offset) while the table scrolls by.
 */
import StatCell from './StatCell.vue';
import { nameColor, nameText } from './row-names.js';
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
    <thead
      class="bg-surface shadow-[inset_0_-1px_0_var(--color-line)]"
      :class="{ 'sticky top-(--header-offset) z-[5] transition-[top] duration-200 ease-out': store.totalsMode === 'hidden' }"
      data-series-thead
    >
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
        v-for="row in rows"
        :key="row"
        class="border-b border-line last:border-b-0"
        :class="{ '[&>*]:opacity-40': !store.rowIncluded(series.id, row) }"
      >
        <th
          scope="row"
          class="border-r border-line bg-raised px-3 py-2 text-left leading-tight"
          :class="nameText"
          :style="nameColor(type(row).quality)"
          data-row-strip
        >
          {{ type(row).label }}
        </th>
        <td v-for="stat in store.data.stats" :key="stat.key" class="border-l border-line/60 px-1.5 py-2 align-middle">
          <StatCell bare :series="series" :row-type="type(row)" :stat="stat" />
        </td>
      </tr>
    </tbody>
  </table>
</template>
