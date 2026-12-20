<script setup>
/**
 * How the page looks: the relic series view (List / Table, where the table fits), where a relic's details show on
 * hover (next to it or at the bottom right; mouse only), icon size and the stat totals card. View only, just for this browser. In the toolbar's View menu and the Settings drawer (tools.js), like
 * FilterPanel and TrackingPanel. `id` keeps its element ids unique, as both can be on the page.
 */
import SegmentedControl from '../ui/SegmentedControl.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch, wide } from '../../composables/media.js';

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'md' }, // the controls' size ("lg" in the drawer, for fingers)
});
const store = useTrackerStore();

const VIEWS = [
  { key: 'list', label: 'List', icon: 'list' },
  { key: 'table', label: 'Table', icon: 'table' },
];
const PLACES = [
  { key: 'anchored', label: 'Next to relic', icon: 'arrow-pointer' },
  { key: 'corner', label: 'Bottom right', icon: 'thumbtack' },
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
    <!-- Mouse only: on a touch screen the details are always the sheet at the bottom. -->
    <FieldGroup v-if="!hasTouch" :id="uid('details')" title="Relic details">
      <SegmentedControl v-model="store.popoverPlace" :options="PLACES" :size="size" item="popover-place" :aria-labelledby="uid('details')" />
    </FieldGroup>
    <FieldGroup :id="uid('icon-size')" title="Icon size">
      <SegmentedControl v-model="store.iconSize" :options="SIZES" :size="size" item="icon-size" :aria-labelledby="uid('icon-size')" />
    </FieldGroup>
    <FieldGroup :id="uid('totals')" title="Base totals">
      <SegmentedControl v-model="store.totalsMode" :options="TOTALS" :size="size" item="totals-mode" :aria-labelledby="uid('totals')" />
      <p class="mt-2 text-xs text-muted">Full and Condensed stay at the top of the screen while you scroll.</p>
    </FieldGroup>
  </div>
</template>
