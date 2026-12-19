<script setup>
/**
 * Tracking: what counts (set bonuses, and which regions your server has reached: one switch per region for all
 * its relic series) and, on touch screens, how a tap collects (the interaction mode). The choices are button
 * groups like View's Cards / Table (the toolbar's "?" explains each). In the toolbar's Tracking menu (DropdownMenu)
 * and the phone Settings drawer, like FilterPanel; how the page looks is ViewPanel. `id` keeps its element ids
 * unique, as both can be on the page.
 */
import { computed } from 'vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch } from '../../composables/useTouch.js';

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'md' }, // the controls' size ("lg" in the drawer, for fingers)
});
const store = useTrackerStore();

const SETS = [
  { key: 'on', label: 'Relics and sets', icon: 'layer-group' },
  { key: 'off', label: 'Relics only', icon: 'gem' },
];
const MODES = [
  { key: 'default', label: 'Default', icon: 'circle-info' },
  { key: 'one-tap', label: 'One tap', icon: 'hand-pointer' },
];

// Every region with relic series, in map order, with how many of them are switched on.
const regions = computed(() =>
  store.data.regions.map((r) => ({ ...r, ...store.regionCounted(r.id) })).filter((r) => r.total),
);

const sets = (key) => (key === 'on') !== store.state.sb && store.toggleSetBonuses();
const uid = (part) => `${props.id}-${part}`;
const title = 'mb-2 block font-semibold text-ink';
</script>

<template>
  <div class="space-y-4" data-tracking-panel>
    <div>
      <span :id="uid('sets')" :class="title">Set bonuses</span>
      <SegmentedControl
        :model-value="store.state.sb ? 'on' : 'off'"
        :options="SETS"
        :size="size"
        item="choice"
        :aria-labelledby="uid('sets')"
        :data-choices="uid('sets')"
        @update:model-value="sets"
      />
    </div>
    <div role="group" :aria-labelledby="uid('regions')">
      <span :id="uid('regions')" class="block font-semibold text-ink">Regions</span>
      <span class="block text-xs text-muted">Switch on the regions your server has reached.</span>
      <ul class="mt-1">
        <li v-for="r in regions" :key="r.id" class="flex items-center gap-2.5" :data-region-switch="r.id">
          <span class="size-2.5 shrink-0 rounded-xs" :style="{ background: r.color }" aria-hidden="true" />
          <span class="min-w-0 flex-1 leading-tight">
            {{ r.name }}
            <span v-if="r.on && r.on < r.total" class="block text-xs text-muted">{{ r.on }} of {{ r.total }} relic series on</span>
          </span>
          <ToggleSwitch
            size="sm"
            :model-value="r.on === r.total"
            :aria-label="r.name"
            @update:model-value="store.setRegionCounted(r.id, $event)"
          />
        </li>
      </ul>
    </div>
    <div v-if="hasTouch">
      <span :id="uid('interaction')" :class="title">Interaction mode</span>
      <SegmentedControl
        :model-value="store.oneTap ? 'one-tap' : 'default'"
        :options="MODES"
        :size="size"
        item="choice"
        :aria-labelledby="uid('interaction')"
        :data-choices="uid('interaction')"
        @update:model-value="store.setOneTap($event === 'one-tap')"
      />
    </div>
  </div>
</template>
