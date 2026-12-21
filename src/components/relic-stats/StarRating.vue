<script setup>
/**
 * A relic's stars in its details (RelicPopover), as in the game: five stars that light up to its star level
 * (hovering previews what choosing one lights), then the awakened star, after a divider; awakened turns all five
 * prismatic too. Choosing one collects the relic at that level; choosing the highest lit star again goes back to
 * 0★ (still collected), and awakened again back to 5★.
 * Read-only (a shared collection, useTrackerView), the stars are only shown.
 *   large: finger-sized (44px) buttons spread across the width (the touch sheet)
 */
import { computed, ref } from 'vue';
import StarIcon from '../ui/StarIcon.vue';
import { useTrackerView } from '../../composables/useTrackerView.js';
import { maxStar } from '../../core/model.js';
import { starLabel } from '../../core/format.js';

const props = defineProps({
  tickKey: { type: String, required: true },
  large: { type: Boolean, default: false },
});
const view = useTrackerView();

const max = maxStar(view.data);
const levels = Array.from({ length: max }, (_, i) => i + 1); // 1★ … 5★, then awakened (max)
const ticked = computed(() => view.isTicked(props.tickKey));
const star = computed(() => view.star(props.tickKey));
// The star under the pointer (a preview), else the relic's own level.
const preview = ref(null);
const shown = computed(() => preview.value ?? (ticked.value ? star.value : 0));
const lit = (n) => shown.value >= n; // awakened lights all five too
const pick = (n) => view.setStar(props.tickKey, ticked.value && star.value === n ? (n === max ? max - 1 : 0) : n);
</script>

<template>
  <!-- Read-only (a shared collection): the same stars, shown, not chosen. -->
  <div
    v-if="view.readonly"
    class="flex items-center"
    :class="large ? 'justify-evenly' : 'justify-center gap-1'"
    role="img"
    :aria-label="ticked && star ? starLabel(star, max) : 'No stars'"
    data-star-rating
  >
    <template v-for="n in levels" :key="n">
      <span v-if="n === max" class="mx-2 h-6 w-px bg-line" aria-hidden="true" />
      <span class="flex items-center justify-center" :class="large ? 'size-11' : 'size-9'" :data-lit="lit(n) || undefined">
        <StarIcon class="size-6" :prismatic="n === max || shown === max" :lit="lit(n)" />
      </span>
    </template>
  </div>
  <div
    v-else
    class="flex items-center"
    :class="large ? 'justify-evenly' : 'justify-center gap-1'"
    role="group"
    aria-label="Stars"
    data-star-rating
    @pointerleave="preview = null"
  >
    <template v-for="n in levels" :key="n">
      <span v-if="n === max" class="mx-2 h-6 w-px bg-line" aria-hidden="true" />
      <button
        type="button"
        :aria-label="starLabel(n, max)"
        :title="starLabel(n, max)"
        :aria-pressed="String(ticked && star === n)"
        class="flex items-center justify-center rounded-ctl"
        :class="large ? 'size-11' : 'size-9'"
        :data-lit="lit(n) || undefined"
        @pointerenter="(e) => e.pointerType === 'mouse' && (preview = n)"
        @click="pick(n)"
      >
        <StarIcon class="size-6" :prismatic="n === max || shown === max" :lit="lit(n)" />
      </button>
    </template>
  </div>
</template>
