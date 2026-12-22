<script setup>
/**
 * A small "?" that explains something, in a card styled like the relic popovers: a title, then the default slot
 * (usually a BulletList of short points), and an arrow pointing at the "?". Unlike the relic popovers it's a plain tooltip: the card can't be hovered or
 * clicked (pointer-events: none). With a mouse it shows while the pointer is on the "?" and closes as soon as it
 * leaves; a click pins it open. A tap (touch) or keyboard toggles it. Clicking elsewhere, Escape or tabbing away
 * closes it. Centred under the "?", nudged sideways to stay inside the window. Point the control it explains
 * at it with `aria-describedby` and the same `id`, so screen readers read the text with the control too.
 * With `label` the "?" is a small text button instead (e.g. "How to use"), and the card is wider.
 * With `opens` (a function), the button calls it instead of showing the card: How to use opening the Settings
 * drawer at its own How to use section, where the page uses that drawer.
 */
import { nextTick, ref } from 'vue';
import FadeTransition from './FadeTransition.vue';
import PopoverArrow from './PopoverArrow.vue';
import { useDismiss } from '../../composables/useDismiss.js';

const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  label: { type: String, default: '' },
  opens: { type: Function, default: null },
});

const MARGIN = 8; // px kept clear of the window's edges

const root = ref(null);
const tip = ref(null);
const open = ref(false);
const pinned = ref(false);
const shift = ref(0);

const dismiss = useDismiss(root, hide);

async function show() {
  if (open.value) return;
  open.value = true;
  dismiss.listen();
  await nextTick();
  // Measured where it would sit centred (without the current shift), then moved back inside the window.
  const r = tip.value.getBoundingClientRect();
  const left = r.left - shift.value;
  const right = left + r.width;
  // The body's width: it clips what's past it (app.css), short of the scrollbar's reserved gutter.
  const edge = document.body.clientWidth - MARGIN;
  shift.value = left < MARGIN ? MARGIN - left : right > edge ? edge - right : 0;
}
function hide() {
  open.value = pinned.value = false;
  dismiss.stop();
}

const isMouse = (e) => e.pointerType === 'mouse';
const onEnter = (e) => isMouse(e) && !props.opens && show();
const onLeave = (e) => isMouse(e) && !pinned.value && hide();
function onClick() {
  if (props.opens) return props.opens();
  // Opened by hovering: the click pins it. Otherwise (touch, keyboard, or already pinned) it toggles.
  if (open.value && !pinned.value && root.value?.matches(':hover')) return (pinned.value = true);
  if (open.value) return hide();
  show();
  pinned.value = true;
}
const onFocusOut = (e) => !root.value?.contains(e.relatedTarget) && hide();
</script>

<template>
  <span ref="root" class="relative inline-flex" @pointerenter="onEnter" @pointerleave="onLeave" @focusout="onFocusOut">
    <button
      type="button"
      :aria-label="label ? null : `About ${props.title}`"
      :aria-expanded="String(open)"
      :aria-controls="opens ? null : id"
      :aria-haspopup="opens ? 'dialog' : null"
      data-help
      class="flex shrink-0 cursor-help items-center justify-center border font-sans leading-none tracking-normal normal-case transition-colors focus-visible:outline-2 focus-visible:outline-accent"
      :class="[
        label ? 'gap-1.5 rounded-ctl px-2.5 py-1.5 text-sm font-medium' : 'size-4 rounded-xs text-[10px] font-bold',
        open ? 'border-accent-rail bg-accent-wash text-accent' : 'border-line hover:border-muted hover:text-ink',
        open ? '' : label ? 'text-muted' : 'text-faint',
      ]"
      @click="onClick"
    >
      <template v-if="label"><FaIcon icon="circle-question" aria-hidden="true" />{{ label }}</template>
      <template v-else>?</template>
    </button>
    <!-- v-show (display:none while closed), so a closed tip can't widen the page; screen readers still get the
         text through the control's aria-describedby. pointer-events-none: the pointer passes through the card
         (it can't be hovered or clicked), so leaving the "?" closes it. -->
    <FadeTransition>
      <span
        v-if="!opens"
        v-show="open"
        :id="id"
        ref="tip"
        role="note"
        data-help-tip
        class="pointer-events-none absolute top-full left-1/2 z-40 block max-w-[calc(100vw-16px)] pt-2.5 text-left font-sans text-sm font-normal tracking-normal text-ink normal-case"
        :class="label ? 'w-[26rem]' : 'w-80'"
        :style="{ transform: `translateX(calc(-50% + ${shift}px))` }"
      >
        <!-- The arrow pointing at the "?", like the relic popovers'. -->
        <PopoverArrow class="top-[calc(0.625rem-8px)]" :style="{ left: `calc(50% - ${shift}px)` }" />
        <span class="block rounded-card border border-line bg-surface p-4 shadow-card">
          <b class="block font-display text-lg leading-tight font-semibold">{{ title }}</b>
          <span class="mt-2 block text-[13px] leading-relaxed text-muted"><slot /></span>
        </span>
      </span>
    </FadeTransition>
  </span>
</template>
