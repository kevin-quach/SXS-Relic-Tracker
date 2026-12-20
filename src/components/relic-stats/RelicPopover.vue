<script setup>
/**
 * The details card for the relic or set under the pointer (or focused). Place once per page. This is the card
 * itself; its content is RelicDetails (with the star rating, StarRating) or SetDetails, then the Collected button,
 * which collects or uncollects either (a collected relic with no lit star is 0★).
 * Next to its box (usePopoverPlacement), with an arrow pointing at it; or, with the details set to the bottom right
 * (tip.corner, a View choice for mouse users), fixed in that corner with a close button; it fades to half while
 * the page scrolls under it (back to full when the pointer is on it, or for the next box hovered). Behind the content, the relic series'
 * region picture (if any) shows faintly at the top, fading out by about 58% of the card's height.
 * Opened by a tap on a touch screen (tip.sheet), it's a sheet at the bottom of the screen instead, like Google Maps'
 * place sheet: it slides up, has a grab handle and a close button, and closes on a drag down (useDragDismiss). The
 * box it shows is scrolled clear of it (useSheetScroll). Collected and the stars are how to change a box on touch.
 * After a few boxes collected that way, the sheet offers One tap mode at its foot (OneTapTip).
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { backgroundUrl, data, regionsOf, bannerPicture } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { useDragDismiss } from '../../composables/useDragDismiss.js';
import { usePopoverPlacement } from '../../composables/usePopoverPlacement.js';
import { useSheetScroll } from '../../composables/useSheetScroll.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { seriesOfKey } from '../../core/model.js';
import CloseButton from '../ui/CloseButton.vue';
import PopoverArrow from '../ui/PopoverArrow.vue';
import RelicDetails from './RelicDetails.vue';
import SetDetails from './SetDetails.vue';
import OneTapTip from './OneTapTip.vue';

const store = useTrackerStore();
const { tip, host, keep, hide, hideSoon } = useRelicTip();
const card = ref(null);
const body = ref(null);

const item = computed(() => tip.value?.item);
const ticked = computed(() => tip.value && store.isTicked(tip.value.key));
const series = computed(() => tip.value && data.seriesById[seriesOfKey(tip.value.key)]);
const pic = computed(() => series.value && bannerPicture(regionsOf(data, series.value)));

const { pos } = usePopoverPlacement(tip, card);
// Fixed at the bottom right (tip.corner) rather than next to its box. Like asSheet, kept while it closes.
const asCorner = ref(false);
watch(tip, (t) => t && (asCorner.value = !!t.corner));
// The corner card fades to half while the page (or a modal) scrolls, so what scrolls under it shows through.
// A box hovered brings it back, unless that's the scroll moving boxes under a still pointer.
const SCROLL_QUIET_MS = 200; // how long after the last scroll a hover counts as the visitor's
const dimmed = ref(false);
let lastScroll = 0;
watch(tip, () => performance.now() - lastScroll > SCROLL_QUIET_MS && (dimmed.value = false));
function onScroll() {
  lastScroll = performance.now();
  if (asCorner.value && tip.value) dimmed.value = true;
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true, capture: true }));
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll, { capture: true }));
// How it comes and goes: the sheet slides up and down, the corner card fades; next to a box it just appears.
const motion = computed(() => {
  if (asSheet.value)
    return {
      enterFromClass: 'translate-y-full',
      leaveToClass: 'translate-y-full',
      enterActiveClass: 'transition-[translate] duration-250 ease-out',
      leaveActiveClass: 'transition-[translate] duration-200 ease-in',
    };
  if (asCorner.value)
    return { enterFromClass: 'opacity-0', leaveToClass: 'opacity-0', enterActiveClass: 'duration-150', leaveActiveClass: 'duration-150' };
  return { css: false };
});
// Where the card goes: the sheet and the corner have fixed places; otherwise next to the box (pos).
const place = computed(() => {
  if (asSheet.value) return { class: 'inset-x-0 bottom-0 mx-auto max-w-lg', style: null };
  if (asCorner.value) {
    const fade = dimmed.value ? 'opacity-50 hover:opacity-100 has-[:focus-visible]:opacity-100' : '';
    return { class: `right-4 bottom-4 w-80 max-w-[calc(100vw-2rem)] transition-opacity duration-200 ${fade}`, style: null };
  }
  return { class: 'w-80 max-w-[calc(100vw-16px)]', style: { left: `${pos.value.left}px`, top: `${pos.value.top}px` } };
});

// The sheet. `asSheet` keeps its last value while it closes, so it slides back down.
const asSheet = ref(false);
watch(tip, (t) => t && (asSheet.value = !!t.sheet));
const drag = useDragDismiss(card, 'y', hide);
// When its content fits (no scrolling), a drag down anywhere on the sheet closes it; otherwise only the handle does.
const fits = ref(true);
useSheetScroll(tip, card, () => (fits.value = body.value ? body.value.scrollHeight <= body.value.clientHeight : true));
</script>

<template>
  <Teleport :to="host || 'body'">
    <Transition v-bind="motion">
      <div
        v-if="item"
        ref="card"
        role="dialog"
        data-relic-popover
        :data-sheet="asSheet || null"
        :data-side="asSheet ? null : asCorner ? 'corner' : pos.side"
        :data-dimmed="dimmed || null"
        :aria-label="item.kind === 'relic' ? item.relic.name : item.set.name"
        class="fixed z-50 text-sm text-ink"
        :class="place.class"
        :style="place.style"
        @mouseenter="keep()"
        @mouseleave="hideSoon()"
        @focusin="keep()"
        @focusout="hideSoon()"
        @pointerdown="asSheet && drag.down($event)"
        @pointermove="asSheet && drag.move($event)"
        @pointerup="asSheet && drag.up($event)"
        @pointercancel="asSheet && drag.up($event)"
      >
        <!-- The arrow pointing at the box: under the card when it's above the box, over it when below. -->
        <PopoverArrow
          v-if="!asSheet && !asCorner"
          :points="pos.side === 'above' ? 'down' : 'up'"
          data-popover-arrow
          :class="pos.side === 'above' ? 'top-[calc(100%-1px)]' : 'bottom-[calc(100%-1px)]'"
          :style="{ left: `${pos.arrow}px` }"
        />
        <div
          ref="body"
          class="relative border border-line bg-surface p-4 shadow-card"
          :class="
            asSheet
              ? (fits ? 'touch-none ' : 'touch-pan-y ') + 'max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-card border-x-0 border-b-0 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:border-x'
              : 'overflow-hidden rounded-card'
          "
        >
          <!-- The sheet's grab handle (drag it down to close; touch-none, so the drag isn't taken for a scroll) and
               close button (the title leaves room for it). -->
          <template v-if="asSheet">
            <div class="relative z-10 -mx-4 -mt-4 flex h-6 touch-none items-center justify-center" data-sheet-handle aria-hidden="true">
              <span class="h-1 w-10 rounded-xs bg-line-strong" />
            </div>
            <CloseButton class="absolute top-2 right-2 z-10" data-sheet-close @click="hide()" />
          </template>
          <CloseButton v-else-if="asCorner" class="absolute top-2 right-2 z-10" data-corner-close @click="hide()" />
          <!-- The picture is moved up by 30% of the card's height; the fade stays where it is on the card. -->
          <div
            v-if="pic"
            class="pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent_58%)]"
          >
            <img
              :src="backgroundUrl(pic.background)"
              alt=""
              class="size-full -translate-y-[30%] object-cover"
              :style="{ objectPosition: pic.backgroundPosition || 'center' }"
            />
          </div>
          <div class="relative">
            <RelicDetails v-if="item.kind === 'relic'" :tip="tip" :series="series" :sheet="asSheet" :closable="asSheet || asCorner" />
            <SetDetails v-else :tip="tip" :closable="asSheet || asCorner" />
            <!-- A toggle with a fixed label, like the other toggle buttons: pressed (with a check) while collected. -->
            <button
              type="button"
              :aria-pressed="String(!!ticked)"
              data-collected
              class="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-ctl border text-[13px] font-semibold transition-colors"
              :class="ticked ? 'border-transparent bg-accent text-surface' : 'border-line-strong text-muted hover:border-accent-rail hover:text-ink'"
              @click="store.setTick(tip.key, !ticked)"
            >
              <FaIcon :icon="ticked ? 'check' : item.kind === 'relic' ? 'gem' : 'layer-group'" class="text-xs" />
              Collected
            </button>
            <OneTapTip v-if="asSheet" :tick-key="tip.key" :ticked="!!ticked" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
