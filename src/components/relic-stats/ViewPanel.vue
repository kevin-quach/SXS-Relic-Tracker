<script setup>
/**
 * How the page looks: the relic series view (Cards / Table, where the table fits), icon size and the stat totals
 * card. View only, just for this browser. In the toolbar's View menu (DropdownMenu) and the phone Settings drawer,
 * like FilterPanel and TrackingPanel. `id` keeps its element ids unique, as both can be on the page.
 */
import SegmentedControl from '../ui/SegmentedControl.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useWide } from '../../composables/useWide.js';

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'md' }, // the controls' size ("lg" in the drawer, for fingers)
});
const store = useTrackerStore();
const { wide } = useWide();

const VIEWS = [
  { key: 'cards', label: 'Cards', icon: 'grip' },
  { key: 'table', label: 'Table', icon: 'table' },
];
const SIZES = store.iconSizes.map((s) => ({ key: s.key, label: s.name }));
const TOTALS = store.totalsModes.map((m) => ({ key: m.key, label: m.name }));

const uid = (part) => `${props.id}-${part}`;
const title = 'mb-2 block font-semibold text-ink';
</script>

<template>
  <div class="space-y-4" data-view-panel>
    <div v-if="wide">
      <span :id="uid('series')" :class="title">Relic series</span>
      <SegmentedControl
        :model-value="store.seriesView"
        :options="VIEWS"
        :size="size"
        item="series-view"
        :aria-labelledby="uid('series')"
        @update:model-value="store.setSeriesView"
      />
    </div>
    <div>
      <span :id="uid('icon-size')" :class="title">Icon size</span>
      <SegmentedControl
        :model-value="store.iconSize"
        :options="SIZES"
        :size="size"
        item="icon-size"
        :aria-labelledby="uid('icon-size')"
        @update:model-value="store.setIconSize"
      />
    </div>
    <div>
      <span :id="uid('totals')" :class="title">Stat totals</span>
      <SegmentedControl
        :model-value="store.totalsMode"
        :options="TOTALS"
        :size="size"
        item="totals-mode"
        :aria-labelledby="uid('totals')"
        @update:model-value="store.setTotalsMode"
      />
      <p class="mt-2 text-xs text-muted">Full and Condensed stay at the top of the screen while you scroll.</p>
    </div>
  </div>
</template>
