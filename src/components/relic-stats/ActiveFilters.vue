<script setup>
/**
 * The active filters bar, under the base totals card, shown only while a filter is on (not in edit mode, which
 * ignores them). Filters are remembered per browser, so this says on every visit what's being left out: "Filters" (not "Showing", which read as a double negative beside the old "Hide collected"),
 * then one chip per
 * filter (Missing only, each element, each rarity, each stat: by name, not
 * its quick pick's), each removed with its ×, then that the base totals still count everything (they're account-wide, while a
 * relic series card's count follows the filters), and Reset filters.
 */
import { computed } from 'vue';
import ElementIcon from '../ui/ElementIcon.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { QUALITY_COLORS, effectLabel } from '../../data/index.js';

const store = useTrackerStore();

const chips = computed(() => [
  ...(store.hideCollected ? [{ key: 'hide', label: 'Missing only', remove: () => (store.hideCollected = false) }] : []),
  ...store.elementFilter.map((e) => ({ key: `el-${e}`, label: e, element: e, remove: () => store.toggleElementFilter(e) })),
  ...store.qualityFilter.map((q) => ({ key: `q-${q}`, label: q, color: QUALITY_COLORS[q].color, remove: () => store.toggleQualityFilter(q) })),
  ...store.statFilter.map((k) => ({
    key: `stat-${k}`,
    label: effectLabel(store.data.stats.find((s) => s.key === k)), // as the Stats filter names it
    remove: () => store.toggleStatFilter(k),
  })),
]);
</script>

<template>
  <section
    v-if="chips.length && !store.editMode"
    aria-label="Active filters"
    class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-dashed border-line-strong px-3 py-2 text-sm sm:px-4"
    data-active-filters
  >
    <span class="flex items-center gap-1.5 font-semibold text-muted">
      <FaIcon icon="filter" class="text-xs" aria-hidden="true" />Filters
    </span>
    <ul class="flex flex-wrap items-center gap-1.5">
      <li v-for="c in chips" :key="c.key">
        <button
          type="button"
          class="flex min-h-7 items-center gap-1.5 rounded-ctl border border-line bg-surface py-0.5 pr-1.5 pl-2 font-medium text-ink transition-colors hover:border-muted"
          :aria-label="`Remove filter: ${c.label}`"
          :data-active-filter="c.key"
          @click="c.remove()"
        >
          <ElementIcon v-if="c.element" :element="c.element" aria-hidden="true" />
          <ColorSwatch v-else-if="c.color" :color="c.color" />
          {{ c.label }}
          <FaIcon icon="xmark" class="text-xs text-muted" aria-hidden="true" />
        </button>
      </li>
    </ul>
    <span class="text-xs text-faint">Base totals still count everything.</span>
    <button
      type="button"
      class="ml-auto font-medium text-muted underline underline-offset-2 hover:text-ink"
      data-active-filters-reset
      @click="store.resetFilters()"
    >
      Reset filters
    </button>
  </section>
</template>
