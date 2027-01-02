<script setup>
/**
 * A relic's stars in its details (RelicPopover), as in the game: five stars that light up to its star level
 * (hovering previews what choosing one lights), then the awakened star, after a divider; awakened turns all five
 * prismatic too. Choosing one collects the relic at that level; choosing the highest lit star again goes back to
 * 0★ (still collected), and awakened again back to 5★.
 * Read-only (a shared collection, useTrackerView), the stars are only shown.
 *   large: finger-sized (44px) buttons spread across the width (the touch sheet)
 *   small: 24px buttons with smaller stars (the Collection Tracker's condensed rows); ignored with large
 */
import { computed, ref } from 'vue';
import StarIcon from '../ui/StarIcon.vue';
import { useTrackerView } from '../../composables/useTrackerView.js';
import { maxStar } from '../../core/model.js';
import { starLabel } from '../../core/format.js';

const props = defineProps({
  tickKey: { type: String, required: true },
  large: { type: Boolean, default: false },
  small: { type: Boolean, default: false },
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
// Each star's box and icon, and the awakened divider, at each size.
const box = computed(() => (props.large ? 'size-11' : props.small ? 'size-6' : 'size-9'));
const icon = computed(() => (props.small && !props.large ? 'size-4' : 'size-6'));
const divider = computed(() => (props.small && !props.large ? 'mx-1 h-4' : 'mx-2 h-6'));
const pick = (n) => view.setStar(props.tickKey, ticked.value && star.value === n ? (n === max ? max - 1 : 0) : n);
</script>

<template>
  <!-- Read-only (a shared collection): the same stars, shown, not chosen. -->
  <div
    v-if="view.readonly"
    class="flex items-center"
    :class="large ? 'justify-evenly' : small ? 'justify-center gap-0.5' : 'justify-center gap-1'"
    role="img"
    :aria-label="ticked && star ? starLabel(star, max) : 'No stars'"
    data-star-rating
  >
    <template v-for="n in levels" :key="n">
      <span v-if="n === max" class="w-px bg-line" :class="divider" aria-hidden="true" />
      <span class="flex items-center justify-center" :class="box" :data-lit="lit(n) || undefined">
        <StarIcon :class="icon" :prismatic="n === max || shown === max" :lit="lit(n)" />
      </span>
    </template>
  </div>
  <div
    v-else
    class="flex items-center"
    :class="large ? 'justify-evenly' : small ? 'justify-center gap-0.5' : 'justify-center gap-1'"
    role="group"
    aria-label="Stars"
    data-star-rating
    @pointerleave="preview = null"
  >
    <template v-for="n in levels" :key="n">
      <span v-if="n === max" class="w-px bg-line" :class="divider" aria-hidden="true" />
      <button
        type="button"
        :aria-label="starLabel(n, max)"
        :title="starLabel(n, max)"
        :aria-pressed="String(ticked && star === n)"
        class="flex items-center justify-center rounded-ctl"
        :class="box"
        :data-lit="lit(n) || undefined"
        @pointerenter="(e) => e.pointerType === 'mouse' && (preview = n)"
        @click="pick(n)"
      >
        <StarIcon :class="icon" :prismatic="n === max || shown === max" :lit="lit(n)" />
      </button>
    </template>
  </div>
</template>
