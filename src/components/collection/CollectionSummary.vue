<script setup>
/**
 * The Collection Tracker's summary, in five tabs (TabBar): **By region** (the default) is how much of each relic
 * series is collected, per rarity, grouped by region (relics from no relic series last, under Other); **By element**
 * is the same per element; **By rarity** is each rarity (Divine too) per element; **By stars** (StarSpread) is how the
 * relics collected are spread over 0★ to awakened. **By stats** (StatTotals) is the stats they give, per stat and
 * rarity, with a total per stat. The overall count is in its header. The tab is remembered per browser
 * (`star-summary-tab`). Counts every relic, whatever the filters (collectionSummary in core/collection/table.js). Each
 * bar has its count and its % above it (the % muted, at its right end, so the counts line up). Selecting the header
 * folds it away, remembered per browser (`star-summary-open`); until chosen, it starts open, but folded on phones.
 * When it's wider than the screen it scrolls sideways, the relic series names staying at the left.
 */
import { computed } from 'vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import TabBar from '../ui/TabBar.vue';
import StarSpread from './StarSpread.vue';
import StatTotals from './StatTotals.vue';
import { ELEMENTS, QUALITY_COLORS } from '../../data/index.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { mobile } from '../../composables/media.js';

const props = defineProps({
  summary: { type: Object, required: true }, // collectionSummary()
  stats: { type: Object, required: true }, // statSummary(), for By stats
  catalog: { type: Object, required: true },
});
const choice = usePersistentRef('star-summary-open', null);
const open = computed({ get: () => choice.value ?? !mobile.value, set: (v) => (choice.value = v) });
// The names' column stays put while the rest scrolls sideways, so it needs a solid background, lit like its row's.
const pinned = 'sticky left-0 z-10 bg-surface group-hover:bg-row-hover';

const n = (x) => x.toLocaleString('en-US');
const pct = (c) => (c.total ? Math.floor((c.have / c.total) * 100) : 0);
const overall = computed(() => props.summary.all);

const TABS = [
  { key: 'region', label: 'By region', short: 'Region', first: 'Relic series', foot: 'All relic series' },
  { key: 'element', label: 'By element', short: 'Element', first: 'Element', foot: 'All elements' },
  { key: 'rarity', label: 'By rarity', short: 'Rarity', first: 'Rarity', foot: 'All rarities' },
  { key: 'stars', label: 'By stars', short: 'Stars' },
  { key: 'stats', label: 'By stats', short: 'Stats' },
];
const saved = usePersistentRef('star-summary-tab', 'region');
const tab = computed({
  get: () => (TABS.some((t) => t.key === saved.value) ? saved.value : 'region'),
  set: (v) => (saved.value = v),
});
const view = computed(() => TABS.find((t) => t.key === tab.value));

/**
 * The table tabs, one template: rows in groups under a heading (regions' relic series; the elements or the rarities as
 * one group with no heading), a column per rarity (by region, by element; bars in the rarity's colour) or per element
 * (by rarity; bars in the row's rarity colour), each cell a count; then All, the row's total, and a totals row.
 * Divine has no column (its two relics are event ones), so All and the totals leave it out there (`shown`); by rarity
 * it's a row, and its totals count every relic (`all`).
 */
const table = computed(() => {
  const s = props.summary;
  if (tab.value === 'rarity') {
    return {
      groups: [{ id: 'rarities', name: null, series: s.rarities }],
      columns: ELEMENTS.filter((e) => s.byElement[e]?.total).map((e) => ({ key: e, element: true })),
      cell: (row, c) => row.byElement[c.key],
      bar: (row) => QUALITY_COLORS[row.id].color,
      foot: (c) => s.byElement[c.key],
      footAll: s.all,
    };
  }
  return {
    groups: tab.value === 'region' ? s.regions : [{ id: 'elements', name: null, series: s.elements }],
    columns: s.qualities.map((q) => ({ key: q, color: QUALITY_COLORS[q].color })),
    cell: (row, c) => row.byQuality[c.key],
    bar: (row, c) => c.color,
    foot: (c) => s.byQuality[c.key],
    footAll: s.shown,
  };
});
</script>

<template>
  <section class="card overflow-clip" aria-labelledby="collection-summary" data-collection-summary>
    <h2 id="collection-summary">
      <button
        type="button"
        class="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left transition-colors hover:bg-row-hover sm:px-6"
        :aria-expanded="String(open)"
        aria-controls="collection-summary-body"
        data-summary-toggle
        @click="open = !open"
      >
        <span class="eyebrow text-ink">Collection summary</span>
        <span class="font-mono text-sm text-muted">
          {{ n(overall.have) }} / {{ n(overall.total) }} relics collected · {{ pct(overall) }}%
        </span>
        <FaIcon
          icon="chevron-down"
          class="ml-auto text-xs text-muted transition-transform"
          :class="{ '-rotate-90': !open }"
        />
      </button>
    </h2>
    <div v-show="open" id="collection-summary-body" class="border-t border-line">
      <TabBar
        v-model="tab"
        id="summary-tab"
        label="Collection summary by"
        :tabs="TABS"
        item="summary-tab"
        class="border-b border-line px-4 sm:px-6"
      />
      <div
        :id="`summary-tab-${tab}-panel`"
        role="tabpanel"
        :aria-labelledby="`summary-tab-${tab}`"
        class="overflow-x-auto select-none"
        :data-summary-panel="tab"
      >
        <StarSpread v-if="tab === 'stars'" :summary="summary" />
        <StatTotals v-else-if="tab === 'stats'" :stats="stats" :catalog="catalog" />
        <table v-else class="w-full border-collapse text-sm">
          <thead class="bg-raised">
            <tr>
              <th scope="col" class="eyebrow sticky left-0 z-10 bg-raised py-2 pr-3 pl-4 text-left sm:pl-6">
                {{ view.first }}
              </th>
              <th v-for="c in table.columns" :key="c.key" scope="col" class="eyebrow px-2 py-2 text-left">
                <span class="flex items-center gap-1.5"
                  ><ElementIcon v-if="c.element" :element="c.key" class="size-4" /><ColorSwatch
                    v-else
                    :color="c.color"
                  />{{ c.key }}</span
                >
              </th>
              <th scope="col" class="eyebrow py-2 pr-4 pl-2 text-left sm:pr-6">All</th>
            </tr>
          </thead>
          <tbody v-for="g in table.groups" :key="g.id">
            <tr v-if="g.name" class="border-t border-line">
              <th
                scope="colgroup"
                :colspan="table.columns.length + 2"
                class="pt-3 pb-1 pl-4 text-left text-xs font-semibold tracking-wide text-muted uppercase sm:pl-6"
              >
                {{ g.name }}
              </th>
            </tr>
            <tr v-for="s in g.series" :key="s.id" class="group hover:bg-row-hover" :data-summary-series="s.id">
              <th scope="row" class="py-1.5 pr-3 pl-4 text-left font-medium whitespace-nowrap sm:pl-6" :class="pinned">
                <span class="flex items-center gap-2"
                  ><ElementIcon v-if="tab === 'element'" :element="s.id" class="size-4" /><ColorSwatch
                    v-else-if="tab === 'rarity'"
                    :color="QUALITY_COLORS[s.id].color"
                  />{{ s.name }}</span
                >
              </th>
              <td v-for="c in table.columns" :key="c.key" class="min-w-32 px-2 py-1.5">
                <template v-if="table.cell(s, c)?.total">
                  <span
                    class="flex items-center gap-1 font-mono text-xs"
                    :class="table.cell(s, c).have === table.cell(s, c).total ? 'text-good' : 'text-ink'"
                  >
                    {{ table.cell(s, c).have }} / {{ table.cell(s, c).total }}
                    <FaIcon v-if="table.cell(s, c).have === table.cell(s, c).total" icon="check" class="text-[10px]" />
                    <span
                      class="ml-auto pl-2"
                      :class="table.cell(s, c).have === table.cell(s, c).total ? 'text-good' : 'text-muted'"
                      data-summary-pct
                    >
                      {{ pct(table.cell(s, c)) }}%
                    </span>
                  </span>
                  <span class="mt-1 block h-1 overflow-hidden rounded-xs bg-line" aria-hidden="true">
                    <span
                      class="block h-full"
                      :style="{ width: `${pct(table.cell(s, c))}%`, background: table.bar(s, c) }"
                    />
                  </span>
                </template>
                <span v-else class="text-faint" aria-label="None">—</span>
              </td>
              <td class="min-w-24 py-1.5 pr-4 pl-2 sm:pr-6">
                <span
                  class="font-mono text-xs font-semibold"
                  :class="s.all.have === s.all.total ? 'text-good' : 'text-ink'"
                  >{{ pct(s.all) }}%</span
                >
                <span class="mt-1 block h-1 overflow-hidden rounded-xs bg-line" aria-hidden="true">
                  <span class="block h-full bg-ink" :style="{ width: `${pct(s.all)}%` }" />
                </span>
              </td>
            </tr>
          </tbody>
          <tfoot class="border-t border-line-strong">
            <tr>
              <th scope="row" class="sticky left-0 z-10 bg-surface py-2 pr-3 pl-4 text-left font-semibold sm:pl-6">
                {{ view.foot }}
              </th>
              <td v-for="c in table.columns" :key="c.key" class="px-2 py-2 font-mono text-xs font-semibold">
                <span class="flex items-center">
                  {{ n(table.foot(c).have) }} / {{ n(table.foot(c).total) }}
                  <span class="ml-auto pl-2 text-muted">{{ pct(table.foot(c)) }}%</span>
                </span>
              </td>
              <td class="py-2 pr-4 pl-2 font-mono text-xs font-semibold sm:pr-6" data-summary-foot-all>
                {{ pct(table.footAll) }}%
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  </section>
</template>
