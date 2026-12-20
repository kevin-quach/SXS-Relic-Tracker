<script setup>
/**
 * A tip at the foot of the relic sheet (RelicPopover on touch, in the Default interaction mode) offering One tap
 * mode, with a button to switch it on there and then. It waits until a few boxes have been collected through the
 * sheet (by then the extra step is felt), shows for a few sheets at most, and stops for good once dismissed or
 * switched on: Turn on One tap or Keep as is. Either answer is final, and says where to change it (Settings,
 * Interaction mode); switching on also says how One tap works. Remembered per browser (`one-tap-tip`).
 */
import { ref, watch } from 'vue';
import BaseButton from '../ui/BaseButton.vue';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  tickKey: { type: String, required: true }, // the box the sheet shows
  ticked: { type: Boolean, required: true },
});
const store = useTrackerStore();

const AFTER_COLLECTS = 3; // boxes collected through the sheet before the tip first shows
const SHOW_TIMES = 3; // sheets it shows on, at most
// Saved whole (usePersistentRef doesn't watch inside an object).
const seen = usePersistentRef('one-tap-tip', { collected: 0, shown: 0, done: false });
const update = (change) => (seen.value = { ...seen.value, ...change });

// Collecting the sheet's box counts toward showing the tip.
watch(
  () => [props.tickKey, props.ticked],
  ([key, now], [was, before]) => key === was && now && !before && update({ collected: seen.value.collected + 1 }),
);

// Whether this sheet shows the tip: decided as it opens on a box, so it doesn't come and go while it's open.
const state = ref(null); // null, 'offer', 'on' or 'kept'
watch(
  () => props.tickKey,
  () => {
    const s = seen.value;
    const offer = !store.oneTap && !s.done && s.collected >= AFTER_COLLECTS && s.shown < SHOW_TIMES;
    state.value = offer ? 'offer' : null;
    if (offer) update({ shown: s.shown + 1 });
  },
  { immediate: true },
);

// Either answer is final: the tip says where to change it and doesn't come back.
function answer(on) {
  if (on) store.oneTap = true;
  update({ done: true });
  state.value = on ? 'on' : 'kept';
}
</script>

<template>
  <div v-if="state" class="mt-4 border-t border-line pt-3 text-xs text-muted" role="status" data-one-tap-tip>
    <!-- The text on the left (wrapping as narrow as it needs to), the two buttons side by side on its right. -->
    <div v-if="state === 'offer'" class="flex items-center gap-3">
      <p class="min-w-0 flex-1">Collecting a lot? <b class="text-ink">One tap</b> collects with a tap and adds a star with each tap after.</p>
      <div class="flex shrink-0 gap-2">
        <BaseButton variant="primary" class="whitespace-nowrap" data-one-tap-on @click="answer(true)">Turn on One tap</BaseButton>
        <BaseButton class="whitespace-nowrap" data-one-tap-keep @click="answer(false)">Keep as is</BaseButton>
      </div>
    </div>
    <p v-else>
      <b class="text-ink">{{ state === 'on' ? 'One tap is on.' : 'Got it.' }}</b>
      <template v-if="state === 'on'"> Tap a relic to collect it, tap again for stars; hold it for these details.</template>
      You can change this anytime in Settings, under Interaction mode.
    </p>
  </div>
</template>
