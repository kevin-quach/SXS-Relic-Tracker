<script setup>
/**
 * How the page looks: the relic series view (Cards / Table, where the table fits), icon size and the stat totals
 * card. View only, just for this browser. In the toolbar's View menu and the Settings drawer (tools.js), like
 * FilterPanel and TrackingPanel. `id` keeps its element ids unique, as both can be on the page.
 */
import SegmentedControl from '../ui/SegmentedControl.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { wide } from '../../composables/media.js';

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'md' }, // the controls' size ("lg" in the drawer, for fingers)
});
const store = useTrackerStore();

const VIEWS = [
  { key: 'cards', label: 'Cards', icon: 'grip' },
  { key: 'table', label: 'Table', icon: 'table' },
];
const SIZES = store.iconSizes.map((s) => ({ key: s.key, label: s.name }));
const TOTALS = store.totalsModes.map((m) => ({ key: m.key, label: m.name }));

const uid = (part) => `${props.id}-${part}`;
</script>

<template>
  <div class="space-y-4" data-view-panel>
    <FieldGroup v-if="wide" :id="uid('series')" title="Relic series">
      <SegmentedControl v-model="store.seriesView" :options="VIEWS" :size="size" item="series-view" :aria-labelledby="uid('series')" />
    </FieldGroup>
    <FieldGroup :id="uid('icon-size')" title="Icon size">
      <SegmentedControl v-model="store.iconSize" :options="SIZES" :size="size" item="icon-size" :aria-labelledby="uid('icon-size')" />
    </FieldGroup>
    <FieldGroup :id="uid('totals')" title="Stat totals">
      <SegmentedControl v-model="store.totalsMode" :options="TOTALS" :size="size" item="totals-mode" :aria-labelledby="uid('totals')" />
      <p class="mt-2 text-xs text-muted">Full and Condensed stay at the top of the screen while you scroll.</p>
    </FieldGroup>
  </div>
</template>
