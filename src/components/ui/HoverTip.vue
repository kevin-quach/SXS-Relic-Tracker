<script setup>
/**
 * A tooltip with a title and a sentence or two, under whatever is in the slot. Shows after HOVER_MS of hovering
 * (so it stays out of the way of quick clicks), or straight away on keyboard focus. Centred under the slot,
 * nudged sideways to stay inside the window. Give the control inside `aria-describedby` with the same `id`, so
 * screen readers read it too.
 */
import { nextTick, ref } from 'vue';

defineProps({
  id: { type: String, required: true },
  title: { type: String, default: '' },
  text: { type: String, required: true },
});

const HOVER_MS = 1000;
const MARGIN = 8;

const tip = ref(null);
const open = ref(false);
const shift = ref(0);
let timer = 0;

async function show() {
  clearTimeout(timer);
  open.value = true;
  await nextTick();
  // Measured where it would sit centred (without the current shift), then moved back inside the window.
  const r = tip.value.getBoundingClientRect();
  const left = r.left - shift.value;
  const right = left + r.width;
  shift.value =
    left < MARGIN ? MARGIN - left : right > window.innerWidth - MARGIN ? window.innerWidth - MARGIN - right : 0;
}
function hide() {
  clearTimeout(timer);
  open.value = false;
}
function onEnter() {
  clearTimeout(timer);
  timer = setTimeout(show, HOVER_MS);
}
function onLeave(e) {
  // Keep it while the control inside still has keyboard focus.
  if (!e.currentTarget.querySelector(':focus-visible')) hide();
  else clearTimeout(timer);
}
const onFocusIn = (e) => e.target.matches(':focus-visible') && show();
</script>

<template>
  <span class="relative inline-flex" @mouseenter="onEnter" @mouseleave="onLeave" @focusin="onFocusIn" @focusout="hide">
    <slot />
    <!-- v-show (display:none while hidden), so a hidden tooltip can't widen the page. -->
    <Transition
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
      enter-active-class="transition-opacity duration-150"
      leave-active-class="transition-opacity duration-100"
    >
      <span
        v-show="open"
        :id="id"
        ref="tip"
        role="tooltip"
        class="pointer-events-none absolute top-full left-1/2 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-lg bg-ink px-3 py-2.5 text-left text-xs leading-relaxed font-normal text-surface shadow-card"
        :style="{ transform: `translateX(calc(-50% + ${shift}px))` }"
      >
        <b v-if="title" class="mb-0.5 block text-[13px] font-semibold">{{ title }}</b>
        {{ text }}
      </span>
    </Transition>
  </span>
</template>
