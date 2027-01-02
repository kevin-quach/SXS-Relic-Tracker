<script setup>
/**
 * The Collection summary's By stats tab: the stats your collected relics give, not progress. A row per stat (Special,
 * flat and % stats, under their headings; the Other group left out), a column per rarity, then each stat's Total over
 * every rarity (adding different stats together would mean nothing, so the total is per stat). Each value is at 0★,
 * with what stars add beside it in green, as in the table (statSummary in core/collection/table.js, at Your levels);
 * flat values abbreviated (188K), the full figure in a hover title. A stat with nothing collected reads "—".
 */
import ColorSwatch from '../ui/ColorSwatch.vue';
import { QUALITY_COLORS } from '../../data/index.js';
import { formatValue } from '../../core/collection/value.js';

const props = defineProps({
  stats: { type: Object, required: true }, // statSummary()
  catalog: { type: Object, required: true },
});

const short = (prop, v) => formatValue(props.catalog, prop, v, { short: true });
// The full figure, for a title, where the shown one was abbreviated.
const full = (prop, v) => {
  const f = formatValue(props.catalog, prop, v);
  return f === short(prop, v) ? undefined : f;
};
// A stat's cells: each rarity's total, then its total over them all.
const cells = (s) => [
  ...props.stats.qualities.map((q) => ({ key: q, t: s.byQuality[q] })),
  { key: 'total', t: s.total },
];
// The names' column stays put while the rest scrolls sideways, so it needs a solid background, lit like its row's.
const pinned = 'sticky left-0 z-10 bg-surface group-hover:bg-row-hover';
</script>

<template>
  <table class="w-full border-collapse text-sm" data-stat-totals>
    <thead class="bg-raised">
      <tr>
        <th scope="col" class="eyebrow sticky left-0 z-10 bg-raised py-2 pr-3 pl-4 text-left sm:pl-6">Stat</th>
        <th v-for="q in stats.qualities" :key="q" scope="col" class="eyebrow px-2 py-2 text-left">
          <span class="flex items-center gap-1.5"><ColorSwatch :color="QUALITY_COLORS[q].color" />{{ q }}</span>
        </th>
        <th scope="col" class="eyebrow py-2 pr-4 pl-2 text-left sm:pr-6">Total</th>
      </tr>
    </thead>
    <tbody v-for="g in stats.groups" :key="g.key">
      <tr class="border-t border-line">
        <th
          scope="colgroup"
          :colspan="stats.qualities.length + 2"
          class="pt-3 pb-1 pl-4 text-left text-xs font-semibold tracking-wide text-muted uppercase sm:pl-6"
        >
          {{ g.label }}
        </th>
      </tr>
      <tr v-for="s in g.stats" :key="s.prop" class="group hover:bg-row-hover" :data-stat-total="s.prop">
        <th scope="row" class="py-1.5 pr-3 pl-4 text-left font-medium whitespace-nowrap sm:pl-6" :class="pinned">
          {{ s.label }}
        </th>
        <td
          v-for="cell in cells(s)"
          :key="cell.key"
          class="min-w-28 py-1.5 font-mono text-xs whitespace-nowrap tabular-nums"
          :class="cell.key === 'total' ? 'pr-4 pl-2 font-semibold sm:pr-6' : 'px-2'"
        >
          <template v-if="cell.t?.count">
            <span :title="full(s.prop, cell.t.base) && `+${full(s.prop, cell.t.base)}`"
              >+{{ short(s.prop, cell.t.base) }}</span
            ><span
              v-if="cell.t.extra > 0"
              class="ml-1 text-good"
              :title="full(s.prop, cell.t.extra) && `+${full(s.prop, cell.t.extra)}`"
              >+{{ short(s.prop, cell.t.extra) }}</span
            >
          </template>
          <span v-else class="text-faint" aria-label="None">—</span>
        </td>
      </tr>
    </tbody>
  </table>
</template>
