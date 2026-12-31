<script setup>
/**
 * The Collection summary's By stars tab: how the relics you've collected are spread over the star levels, 0★ to
 * awakened, per rarity and overall. Unlike the other tabs, each bar is out of the relics collected (not every relic):
 * a stacked bar (StackedBar), one segment per star level in a grey ramp from light (0★) to dark (awakened), the
 * `--star-level-N` tokens (one hue, so nothing in it reads as a rarity; dark mode has its own steps, dim to bright),
 * each named in its tooltip. Then a column per level with its count and its share of those collected; each column's
 * heading carries its colour, so the headings are the bar's legend.
 * Counts as the other tabs do: only relic series Server progress has unlocked (collectionSummary's `stars`).
 */
import { computed } from 'vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import StackedBar from '../ui/StackedBar.vue';
import { QUALITY_COLORS } from '../../data/index.js';
import { STAR_LEVELS } from '../../core/collection/table.js';

const props = defineProps({
  summary: { type: Object, required: true }, // collectionSummary()
});

const LEVELS = Array.from({ length: STAR_LEVELS }, (_, i) => ({
  n: i,
  label: i === STAR_LEVELS - 1 ? 'Awakened' : `${i}★`,
  color: `var(--star-level-${i})`,
}));
// The names' column stays put while the rest scrolls sideways, so it needs a solid background, lit like its row's.
const pinned = 'sticky left-0 z-10 bg-surface group-hover:bg-row-hover';

const n = (x) => x.toLocaleString('en-US');
const share = (count, have) => (have ? Math.round((count / have) * 100) : 0);

/** A line of the table: its name, how many are collected, how many at each level, and its bar's segments and label. */
function line(key, name, have, levels) {
  return {
    key,
    name,
    have,
    levels,
    segments: LEVELS.map((l) => ({
      key: l.n,
      value: levels[l.n],
      color: l.color,
      title: `${name} · ${l.label}: ${n(levels[l.n])} of ${n(have)} collected (${share(levels[l.n], have)}%)`,
    })),
    label: have ? `${name}: ${LEVELS.map((l) => `${l.label} ${levels[l.n]}`).join(', ')}` : `${name}: none collected`,
  };
}
const empty = () => Array(STAR_LEVELS).fill(0);
const rows = computed(() =>
  // Every rarity, Divine too, so the rows add up to the total.
  props.summary.rarities.map((r) => line(r.id, r.name, r.all.have, props.summary.stars.byQuality[r.id] ?? empty())),
);
const total = computed(() => line('all', 'All rarities', props.summary.all.have, props.summary.stars.all));
</script>

<template>
  <table class="w-full border-collapse text-sm" data-star-spread>
    <thead class="bg-raised">
      <tr>
        <th scope="col" class="eyebrow sticky left-0 z-10 bg-raised py-2 pr-3 pl-4 text-left sm:pl-6">Rarity</th>
        <th scope="col" class="eyebrow px-2 py-2 text-left">Collected</th>
        <th scope="col" class="eyebrow px-2 py-2 text-left">By star level</th>
        <th v-for="l in LEVELS" :key="l.n" scope="col" class="eyebrow px-2 py-2 text-left last:pr-4 sm:last:pr-6">
          <span class="flex items-center gap-1.5 whitespace-nowrap"><ColorSwatch :color="l.color" />{{ l.label }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="r in rows" :key="r.key" class="group hover:bg-row-hover" :data-spread-row="r.key">
        <th scope="row" class="py-2 pr-3 pl-4 text-left font-medium whitespace-nowrap sm:pl-6" :class="pinned">
          <span class="flex items-center gap-2"><ColorSwatch :color="QUALITY_COLORS[r.key].color" />{{ r.name }}</span>
        </th>
        <td class="px-2 py-2 font-mono text-xs">{{ n(r.have) }}</td>
        <td class="min-w-48 px-2 py-2"><StackedBar :segments="r.segments" :label="r.label" /></td>
        <td v-for="l in LEVELS" :key="l.n" class="min-w-20 px-2 py-2 font-mono text-xs last:pr-4 sm:last:pr-6">
          <span class="flex items-center" :class="r.levels[l.n] ? 'text-ink' : 'text-muted'">
            {{ n(r.levels[l.n]) }}<span class="ml-auto pl-2 text-muted">{{ share(r.levels[l.n], r.have) }}%</span>
          </span>
        </td>
      </tr>
    </tbody>
    <tfoot class="border-t border-line-strong">
      <tr :data-spread-row="total.key">
        <th scope="row" class="sticky left-0 z-10 bg-surface py-2 pr-3 pl-4 text-left font-semibold whitespace-nowrap sm:pl-6">
          {{ total.name }}
        </th>
        <td class="px-2 py-2 font-mono text-xs font-semibold">{{ n(total.have) }}</td>
        <td class="min-w-48 px-2 py-2"><StackedBar :segments="total.segments" :label="total.label" /></td>
        <td v-for="l in LEVELS" :key="l.n" class="px-2 py-2 font-mono text-xs font-semibold last:pr-4 sm:last:pr-6">
          <span class="flex items-center">
            {{ n(total.levels[l.n])
            }}<span class="ml-auto pl-2 text-muted">{{ share(total.levels[l.n], total.have) }}%</span>
          </span>
        </td>
      </tr>
    </tfoot>
  </table>
</template>
