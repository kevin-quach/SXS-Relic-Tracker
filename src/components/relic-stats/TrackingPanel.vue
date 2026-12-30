<script setup>
/**
 * Tracking: what counts (set bonuses, and how far your server has got: Server progress, one choice of the latest
 * relic series unlocked, with the regions listed under it, whose squares also set it: ServerProgress) and, on touch screens, how a tap collects (the interaction mode). The choices are button
 * groups like View's List / Table (the toolbar's "?" explains each). In the toolbar's Tracking menu and the
 * Settings drawer (tools.js); how the page looks is ViewPanel. `id` keeps its element ids unique, as both can be
 * on the page.
 */
import SegmentedControl from '../ui/SegmentedControl.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import ServerProgress from './ServerProgress.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch } from '../../composables/media.js';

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

const sets = (key) => (key === 'on') !== store.state.sb && store.toggleSetBonuses();
const uid = (part) => `${props.id}-${part}`;
</script>

<template>
  <div class="space-y-4" data-tracking-panel>
    <FieldGroup :id="uid('sets')" title="Set bonuses">
      <SegmentedControl
        :model-value="store.state.sb ? 'on' : 'off'"
        :options="SETS"
        :size="size"
        item="choice"
        :aria-labelledby="uid('sets')"
        :data-choices="uid('sets')"
        @update:model-value="sets"
      />
    </FieldGroup>
    <FieldGroup v-if="store.unlockLine.length" :id="uid('server-progress')" title="Server progress" hint="The latest relic series your server has unlocked.">
      <ServerProgress :id="uid('server-progress')" :size="size" />
    </FieldGroup>
    <FieldGroup v-if="hasTouch" :id="uid('interaction')" title="Interaction mode">
      <SegmentedControl
        :model-value="store.oneTap ? 'one-tap' : 'default'"
        :options="MODES"
        :size="size"
        item="choice"
        :aria-labelledby="uid('interaction')"
        :data-choices="uid('interaction')"
        @update:model-value="store.oneTap = $event === 'one-tap'"
      />
    </FieldGroup>
  </div>
</template>
