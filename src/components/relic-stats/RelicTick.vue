<script setup>
/**
 * A box with a relic (or set) bound to it: shows the relic's icon, or the set's four icons.
 * Greyed out until ticked. A ticked box gets a border in its rarity's colour (Mythic, Legendary, Epic:
 * QUALITY_COLORS, like its glow) and a badge with its stars, its border in the same colour; star levels don't
 * change the colours. An awakened relic gets the holographic gradient border, wash, glow and badge.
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
 */
import { computed, ref } from 'vue';
import { QUALITY_COLORS, qualityGlow } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { isTouch, LONG_PRESS_MS, MOVE_TOLERANCE } from '../../composables/useTouch.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { maxStar } from '../../core/model.js';
import { starLabel } from '../../core/format.js';
import StarIcon from '../ui/StarIcon.vue';
import RelicImage from './RelicImage.vue';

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
// Outlined while its details are in the relic sheet or the stat details' side panel, which stay put: so it's clear
// which box they're about.
const inSheet = computed(() => (tip.value?.sheet || tip.value?.pane) && tip.value.key === props.tickKey);
const star = computed(() => (props.item.kind === 'relic' ? store.star(props.tickKey) : 0));
const quality = computed(() => (props.item.kind === 'relic' ? props.item.relic.quality : props.item.set.quality));
const glow = computed(() => qualityGlow(quality.value));
const rarity = computed(() => QUALITY_COLORS[quality.value]?.color ?? 'var(--color-muted)');
const max = maxStar(store.data);
const awakened = computed(() => star.value === max);
// Awakened: the holographic gradient (--star-holo in app.css) as the border, with a glow in --star-6.
const holo = (fill, glow) => ({
  borderColor: 'transparent',
  background: `${fill} padding-box, var(--star-holo) border-box`,
  boxShadow: `0 0 ${glow}`,
});
const boxStyle = computed(() => {
  if (!ticked.value) return null;
  if (awakened.value) return holo('var(--star-holo-wash)', '10px color-mix(in oklab, var(--star-6) 75%, transparent)');
  return { borderColor: rarity.value };
});
const badge = computed(() =>
  awakened.value
    ? {
        ...holo('linear-gradient(var(--color-surface), var(--color-surface))', '6px color-mix(in oklab, var(--star-6) 60%, transparent)'),
        color: 'color-mix(in oklab, var(--star-6) 72%, var(--color-ink))',
      }
    : { color: 'var(--color-ink)', background: 'var(--color-surface)', borderColor: rarity.value },
);
const label = computed(() => (star.value ? `${props.label}, ${starLabel(star.value, max).toLowerCase()}` : props.label));

const box = () => ({ item: props.item, row: props.row, stat: props.stat, key: props.tickKey });
const open = (el) => show(box(), el, { corner: store.popoverPlace === 'corner' });

// One tap's label above the box: what the last tap did. `n` restarts its animation on every tap.
const ECHO_MS = 1100; // as long as the tap-echo animation (app.css)
const echo = ref(null);
let echoTimer = 0;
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
  if (e.pointerType === 'mouse') open(e.currentTarget);
}
function onLeave(e) {
  if (e.pointerType === 'mouse') hideSoon();
}
// The label's click is what toggles its checkbox: prevent that and step the box instead.
function onClick(e) {
  endHold();
  if (e.detail === 0) return open(e.currentTarget); // keyboard (Space): the checkbox ticks on/off as usual
  e.preventDefault();
  const touch = isTouch(press.type);
  if (touch && !store.oneTap) return sheet(e.currentTarget);
  store.cycleTick(props.tickKey, props.item.kind === 'relic');
  // A mouse keeps the hovered popover open, showing the new star. A tap keeps this box's sheet if it's open
  // (showing the new star) and closes another's.
  if (!touch) return open(e.currentTarget);
  showEcho();
  if (tip.value?.sheet && !inSheet.value) hide();
}
// No browser menu over a box (a long press on touch would open one); with a mouse, a right-click steps it back.
function onContextMenu(e) {
  e.preventDefault();
  if (isTouch(press.type)) return;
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
    class="relative isolate flex size-(--relic-box) shrink-0 cursor-pointer select-none [-webkit-touch-callout:none] items-center justify-center rounded-ctl border-[1.5px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
    :class="[ticked ? '' : 'border-line-strong bg-surface hover:border-accent-rail', inSheet && 'outline-2 outline-offset-2 outline-accent', echo && 'z-20']"
    :style="boxStyle"
    data-relic-box
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="endHold"
    @pointercancel="endHold"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @contextmenu="onContextMenu"
    @click="onClick"
  >
    <span
      class="pointer-events-none absolute inset-0 -z-10 rounded-ctl transition-[opacity,filter]"
      :class="ticked ? 'opacity-100' : 'opacity-30 grayscale'"
      :style="{ background: glow }"
      aria-hidden="true"
    />
    <input
      :checked="ticked"
      type="checkbox"
      class="sr-only"
      :aria-label="label"
      @change="store.setTick(tickKey, $event.target.checked)"
      @focus="onFocus"
      @blur="hideSoon()"
      @keydown="onKey"
    />
    <RelicImage
      v-if="item.kind === 'relic'"
      :id="item.id"
      loading="lazy"
      class="size-full p-0.5 transition"
      :class="{ 'opacity-45 grayscale': !ticked }"
    />
    <span v-else class="grid size-4/5 grid-cols-2 grid-rows-2 transition" :class="{ 'opacity-45 grayscale': !ticked }">
      <RelicImage v-for="id in item.set.relics.slice(0, 4)" :id="id" :key="id" loading="lazy" class="size-full min-h-0 min-w-0" />
    </span>
    <span
      v-if="ticked"
      class="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center gap-px rounded-[3px] border px-1 font-mono text-[9px] leading-none font-semibold"
      :style="badge"
      aria-hidden="true"
    >
      <StarIcon v-if="awakened" prismatic class="size-3" />
      <template v-else-if="star">{{ star }}<StarIcon class="size-2.5" :glow="false" /></template>
      <FaIcon v-else icon="check" />
    </span>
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
