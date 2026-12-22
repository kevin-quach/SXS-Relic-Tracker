<script setup>
/**
 * A box with a relic (or set) bound to it: shows the relic's icon, or the set's four icons (RelicFace, which the
 * share page's boxes use too). Greyed out until ticked. A ticked box gets a border in its rarity's colour (Mythic,
 * Legendary, Epic: QUALITY_COLORS, like its glow) and a badge with its stars, its border in the same colour; star
 * levels don't change the colours. An awakened relic gets the holographic gradient border, wash, glow and badge.
 * With a mouse, a click steps the box on (store.cycleTick): a relic goes off → 0★ → 1★ … → awakened, so each new
 * star is one more click, and stops there (one click too many would lose every star); a set ticks on and off. A
 * right-click steps it back (store.stepBackTick): one
 * star down, then off; it does nothing to an unticked box. Hover or focus shows its details (RelicPopover, where
 * stars can also be chosen). Space on a focused box just ticks it on or off, and keys 0–6 set stars.
 * On a touch screen (decided per press, by pointerType) a tap only opens the details, as a sheet at the bottom
 * of the screen; collecting and stars are chosen there, so a stray tap never changes anything. The box shown in
 * the sheet is outlined. With One-tap on (store.oneTap), a tap steps the box like a click and press and hold
 * opens the sheet; each tap shows what it did in a short label above the box ("Collected", "2★", "Awakened", or
 * "Removed" for a set tapped off), so the steps are clear where the finger is; a tap on an awakened relic shows
 * Awakened again.
 * While a mouse hovers a set bonus, the set's other bonuses a click would change too (collecting Awakened collects
 * 3-star and Complete set; taking back Complete set takes back the higher ones) are lightly outlined: useSetPreview.
 * A set bonus whose set follows its relics (followsRelics: all four tracked) is collected like any other (it raises
 * the relics, without asking: store.setTick); once collected it can't be taken back by hand (its relics would collect
 * it again): a click or tap only opens its details (which say what gave it), a right-click or Space does nothing.
 */
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { useSetPreview } from '../../composables/useSetPreview.js';
import { isTouch, LONG_PRESS_MS, MOVE_TOLERANCE } from '../../composables/useTouch.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { followsRelics, maxStar, setOfBox } from '../../core/model.js';
import { starLabel } from '../../core/format.js';
import RelicFace, { faceBoxStyle } from './RelicFace.vue';

const props = defineProps({
  item: { type: Object, required: true }, // from boxItem()
  row: { type: Object, required: true }, // the row type
  stat: { type: Object, required: true },
  tickKey: { type: String, required: true },
  label: { type: String, required: true },
});
const store = useTrackerStore();
const { tip, show, hide, hideSoon, holdOpen } = useRelicTip();

const ticked = computed(() => store.isTicked(props.tickKey));
// Lightly outlined while the hovered set bonus would change it too (useSetPreview).
const preview = useSetPreview();
const affected = computed(() => preview.isAffected(props.tickKey));
onBeforeUnmount(() => preview.leave(props.tickKey));
// Outlined while its details are in the relic sheet or the stat details' side panel, which stay put: so it's clear
// which box they're about.
const inSheet = computed(() => (tip.value?.sheet || tip.value?.pane) && tip.value.key === props.tickKey);
const star = computed(() => (props.item.kind === 'relic' ? store.star(props.tickKey) : 0));
const max = maxStar(store.data);
const awakened = computed(() => star.value === max);
const boxStyle = computed(() => faceBoxStyle(props.item, ticked.value, awakened.value));
const label = computed(() => (star.value ? `${props.label}, ${starLabel(star.value, max).toLowerCase()}` : props.label));

// A collected set bonus that follows its relics: only its details open.
const locked = computed(() => ticked.value && followsRelics(store.data, setOfBox(store.data, props.tickKey)));
const box = () => ({ item: props.item, row: props.row, stat: props.stat, key: props.tickKey });
const open = (el) => show(box(), el, { corner: store.popoverPlace === 'corner' });

// One tap's label above the box: what the last tap did. `n` restarts its animation on every tap.
const ECHO_MS = 1100; // as long as the tap-echo animation (app.css)
const echo = ref(null);
let echoTimer = 0;
// Space on the box: ticks it on or off. The checkbox then shows what the store has, which is unchanged while it asks
// first (collecting a set bonus: SetRelicsModal) or after Cancel.
function onChange(e) {
  store.setTick(props.tickKey, e.target.checked);
  e.target.checked = ticked.value;
}

function showEcho() {
  const relic = props.item.kind === 'relic';
  const text = !ticked.value ? 'Removed' : !relic || !star.value ? 'Collected' : awakened.value ? 'Awakened' : `${star.value}★`;
  echo.value = { text, removed: !ticked.value, n: (echo.value?.n ?? 0) + 1 };
  clearTimeout(echoTimer);
  echoTimer = setTimeout(() => (echo.value = null), ECHO_MS);
}

// The press in progress: its pointer type (a touch opens the sheet, a mouse ticks), where it started, and
// whether it became a long press (One-tap mode).
let press = { type: '', x: 0, y: 0, long: false };
let holdTimer = 0;
const endHold = () => clearTimeout(holdTimer);
const sheet = (el) => show(box(), el, { sheet: true });

function onPointerDown(e) {
  endHold();
  press = { type: e.pointerType, x: e.clientX, y: e.clientY, long: false };
  if (!isTouch(e.pointerType) || !store.oneTap) return;
  const el = e.currentTarget;
  holdTimer = setTimeout(() => {
    press.long = true;
    holdOpen(box(), el);
  }, LONG_PRESS_MS);
}
function onPointerMove(e) {
  if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > MOVE_TOLERANCE) endHold();
}
// Hover only for a mouse: a tap's emulated hover would open the popover.
function onEnter(e) {
  if (e.pointerType !== 'mouse') return;
  preview.enter(props.tickKey);
  open(e.currentTarget);
}
function onLeave(e) {
  if (e.pointerType !== 'mouse') return;
  preview.leave(props.tickKey);
  hideSoon();
}
// The label's click is what toggles its checkbox: prevent that and step the box instead.
function onClick(e) {
  endHold();
  if (e.detail === 0) return open(e.currentTarget); // keyboard (Space): the checkbox ticks on/off as usual
  e.preventDefault();
  const touch = isTouch(press.type);
  if (touch && (!store.oneTap || locked.value)) return sheet(e.currentTarget);
  if (locked.value) return open(e.currentTarget);
  store.cycleTick(props.tickKey, props.item.kind === 'relic');
  if (store.setRelicsAsk) return; // it asks first (SetRelicsModal): nothing has changed yet
  // A mouse keeps the hovered popover open, showing the new star. A tap keeps this box's sheet if it's open
  // (showing the new star) and closes another's.
  if (!touch) return open(e.currentTarget);
  showEcho();
  if (tip.value?.sheet && !inSheet.value) hide();
}
// No browser menu over a box (a long press on touch would open one); with a mouse, a right-click steps it back.
function onContextMenu(e) {
  e.preventDefault();
  if (isTouch(press.type) || locked.value) return;
  store.stepBackTick(props.tickKey);
  open(e.currentTarget);
}
function onFocus(e) {
  // A tap focuses the box too: its click decides what happens instead.
  if (isTouch(press.type)) return;
  open(e.target.parentElement);
}

function onKey(e) {
  if (props.item.kind !== 'relic' || !/^[0-9]$/.test(e.key)) return;
  e.preventDefault();
  store.setStar(props.tickKey, +e.key);
  open(e.target.parentElement);
}
</script>

<template>
  <label
    class="relative isolate flex size-(--relic-box) shrink-0 select-none [-webkit-touch-callout:none] items-center justify-center rounded-ctl border-[1.5px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
    :class="[locked ? 'cursor-default' : 'cursor-pointer', ticked ? '' : 'border-line-strong bg-surface hover:border-accent-rail', inSheet ? 'outline-2 outline-offset-2 outline-accent' : affected && 'outline-1 outline-offset-2 outline-accent-rail', echo && 'z-20']"
    :style="boxStyle"
    data-relic-box
    :data-set-preview="affected || null"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="endHold"
    @pointercancel="endHold"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @contextmenu="onContextMenu"
    @click="onClick"
  >
    <input
      :checked="ticked"
      type="checkbox"
      class="sr-only"
      :aria-label="label"
      :aria-readonly="locked || null"
      :aria-description="locked ? 'Collected by its relics' : null"
      @change="onChange"
      @focus="onFocus"
      @blur="hideSoon()"
      @keydown="onKey"
    />
    <RelicFace :item="item" :ticked="ticked" :star="star" :max="max" />
    <span
      v-if="echo"
      :key="echo.n"
      class="tap-echo pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 rounded-xs px-1.5 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap text-surface shadow-card"
      :class="echo.removed ? 'bg-warn' : 'bg-ink'"
      aria-hidden="true"
      data-tap-echo
    >
      {{ echo.text }}
    </span>
  </label>
</template>
