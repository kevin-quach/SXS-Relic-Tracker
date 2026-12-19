<script setup>
/**
 * Tracking: what counts (set bonuses) and, on touch screens, how a tap collects (the interaction mode), as choice
 * cards. In the toolbar's Tracking menu (DropdownMenu) and the phone Settings drawer, like FilterPanel; how the page
 * looks is ViewPanel. `id` keeps its element ids and radio names unique, as both can be on the page.
 */
import ChoiceCards from '../ui/ChoiceCards.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch } from '../../composables/useTouch.js';

const props = defineProps({
  id: { type: String, required: true },
});
const store = useTrackerStore();

const SETS = [
  { key: 'on', label: 'Relics and sets', icon: 'layer-group', text: 'Count complete-set, 3-star and awakened bonuses too.' },
  { key: 'off', label: 'Relics only', icon: 'gem', text: 'Leave set bonuses out of the totals and the cards.' },
];
const MODES = [
  { key: 'default', label: 'Default', icon: 'circle-info', text: 'Tap a relic for its details, then collect it and pick its stars there.' },
  { key: 'one-tap', label: 'One tap', icon: 'hand-pointer', text: 'Tap to collect a relic and add stars. Press and hold for its details.' },
];

const sets = (key) => (key === 'on') !== store.state.sb && store.toggleSetBonuses();
const uid = (part) => `${props.id}-${part}`;
const title = 'mb-2 block font-semibold text-ink';
</script>

<template>
  <div class="space-y-4" data-tracking-panel>
    <div>
      <span :id="uid('sets')" :class="title">Set bonuses</span>
      <ChoiceCards
        :model-value="store.state.sb ? 'on' : 'off'"
        :options="SETS"
        :name="uid('sets')"
        label="Set bonuses"
        @update:model-value="sets"
      />
    </div>
    <div v-if="hasTouch">
      <span :class="title">Interaction mode</span>
      <ChoiceCards
        :model-value="store.oneTap ? 'one-tap' : 'default'"
        :options="MODES"
        :name="uid('interaction')"
        label="Interaction mode"
        @update:model-value="store.setOneTap($event === 'one-tap')"
      />
    </div>
  </div>
</template>
