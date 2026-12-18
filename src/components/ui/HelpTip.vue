<script setup>
/**
 * A small "?" that explains something, in a card styled like the relic popovers (title, a sentence or two, an
 * arrow pointing at the "?"). Unlike the relic popovers it's a plain tooltip: the card can't be hovered or
 * clicked (pointer-events: none). With a mouse it shows while the pointer is on the "?" and closes as soon as it
 * leaves; a click pins it open. A tap (touch) or keyboard toggles it. Clicking elsewhere, Escape or tabbing away
 * closes it. Centred under the "?", nudged sideways to stay inside the window. Point the control it explains
 * at it with `aria-describedby` and the same `id`, so screen readers read the text with the control too.
 * With `label` the "?" is a small text button instead (e.g. "How to use"), and the card is wider; longer help
 * (a list) goes in the default slot instead of `text`.
 */
import { nextTick, onBeforeUnmount, ref } from 'vue';

const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  text: { type: String, default: '' },
  label: { type: String, default: '' },
});

const MARGIN = 8;

const root = ref(null);
const tip = ref(null);
const open = ref(false);
const pinned = ref(false);
const shift = ref(0);

function onOutside(e) {
  if (!root.value?.contains(e.target)) hide();
}
const onKey = (e) => e.key === 'Escape' && hide();

async function show() {
  if (open.value) return;
  open.value = true;
  document.addEventListener('pointerdown', onOutside, true);
  document.addEventListener('keydown', onKey);
  await nextTick();
  // Measured where it would sit centred (without the current shift), then moved back inside the window.
  const r = tip.value.getBoundingClientRect();
  const left = r.left - shift.value;
  const right = left + r.width;
  shift.value =
    left < MARGIN ? MARGIN - left : right > window.innerWidth - MARGIN ? window.innerWidth - MARGIN - right : 0;
}
function hide() {
  open.value = pinned.value = false;
  document.removeEventListener('pointerdown', onOutside, true);
  document.removeEventListener('keydown', onKey);
}

const isMouse = (e) => e.pointerType === 'mouse';
const onEnter = (e) => isMouse(e) && show();
const onLeave = (e) => isMouse(e) && !pinned.value && hide();
function onClick() {
  // Opened by hovering: the click pins it. Otherwise (touch, keyboard, or already pinned) it toggles.
  if (open.value && !pinned.value && root.value?.matches(':hover')) return (pinned.value = true);
  if (open.value) return hide();
  show();
  pinned.value = true;
}
const onFocusOut = (e) => !root.value?.contains(e.relatedTarget) && hide();
onBeforeUnmount(hide);
</script>

<template>
  <span ref="root" class="relative inline-flex" @pointerenter="onEnter" @pointerleave="onLeave" @focusout="onFocusOut">
    <button
      type="button"
      :aria-label="label ? null : `About ${props.title}`"
      :aria-expanded="String(open)"
      :aria-controls="id"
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
        role="note"
        data-help-tip
        class="pointer-events-none absolute top-full left-1/2 z-40 block max-w-[calc(100vw-16px)] pt-2.5 text-left font-sans text-sm font-normal tracking-normal text-ink normal-case"
        :class="label ? 'w-[26rem]' : 'w-80'"
        :style="{ transform: `translateX(calc(-50% + ${shift}px))` }"
      >
        <!-- The arrow pointing at the "?", like the relic popovers'. Its base overlaps the card's border by 1px. -->
        <svg
          aria-hidden="true"
          width="18"
          height="9"
          viewBox="0 0 18 9"
          class="absolute top-[calc(0.625rem-8px)] z-10 -translate-x-1/2 overflow-visible fill-surface stroke-line"
          :style="{ left: `calc(50% - ${shift}px)` }"
        >
          <path d="M0 9.5 L9 0.5 L18 9.5" stroke-width="1" stroke-linejoin="round" />
        </svg>
        <span class="block rounded-card border border-line bg-surface p-4 shadow-card">
          <b class="block font-display text-lg leading-tight font-semibold">{{ title }}</b>
          <span class="mt-2 block text-[13px] leading-relaxed text-muted"><slot>{{ text }}</slot></span>
        </span>
      </span>
    </Transition>
  </span>
</template>
