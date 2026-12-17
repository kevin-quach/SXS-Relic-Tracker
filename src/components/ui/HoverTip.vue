<script setup>
/**
 * A tooltip with a title and a sentence or two, under whatever is in the slot. Shows after 2 seconds of hovering
 * (so it stays out of the way of quick clicks), or straight away on keyboard focus; centred under it but nudged sideways to stay inside the window. Give the control inside
 * `aria-describedby` with the same `id`, so screen readers read it too.
 */
import { ref } from 'vue';

defineProps({
  id: { type: String, required: true },
  title: { type: String, default: '' },
  text: { type: String, required: true },
});

const tip = ref(null);
const shift = ref(0);
const MARGIN = 8;

// Measured where it would sit centred (without the current shift), then moved back inside the window. It's
// display:none while hidden (so it can't widen the page); :hover already applies here, so it can be measured.
function fit() {
  const el = tip.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const left = r.left - shift.value;
  const right = left + r.width;
  shift.value =
    left < MARGIN ? MARGIN - left : right > window.innerWidth - MARGIN ? window.innerWidth - MARGIN - right : 0;
}
</script>

<template>
  <span class="group/tip relative inline-flex" @mouseenter="fit" @focusin="fit">
    <slot />
    <span
      :id="id"
      ref="tip"
      role="tooltip"
      class="pointer-events-none absolute hidden top-full left-1/2 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-lg bg-ink px-3 py-2.5 text-left text-xs leading-relaxed font-normal text-surface opacity-0 shadow-card transition-opacity delay-0 duration-150 group-hover/tip:block group-hover/tip:opacity-100 group-hover/tip:delay-[2s] group-has-[:focus-visible]/tip:block group-has-[:focus-visible]/tip:opacity-100 starting:opacity-0"
      :style="{ transform: `translateX(calc(-50% + ${shift}px))` }"
    >
      <b v-if="title" class="mb-0.5 block text-[13px] font-semibold">{{ title }}</b>
      {{ text }}
    </span>
  </span>
</template>
