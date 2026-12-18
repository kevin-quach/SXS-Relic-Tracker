<script setup>
/**
 * A box with a relic (or set) bound to it: shows the relic's icon, or the set's four icons.
 * Greyed out until ticked. A ticked box takes its star tier's colour (--star-N in app.css; grey at 0★) and a
 * badge; an awakened relic gets the holographic gradient border, wash and badge.
 * A click or tap steps the box on (store.cycleTick): a relic goes off → 0★ → 1★ … → awakened → off, so each
 * new star is one more click; a set ticks on and off. A right-click steps it back (store.stepBackTick): one
 * star down, then off; it does nothing to an unticked box. Space on a focused box just ticks it on or off, and
 * keys 0–6 set stars. Details (RelicPopover, where stars can also be chosen): hover or focus with a mouse or
 * keyboard; on a touch screen (decided per press, by pointerType), press and hold.
 */
import { computed } from 'vue';
import { qualityGlow, relicIcon } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { isTouch, LONG_PRESS_MS, MOVE_TOLERANCE } from '../../composables/useTouch.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  item: { type: Object, required: true }, // from boxItem()
  row: { type: Object, required: true }, // the row type
  stat: { type: Object, required: true },
  tickKey: { type: String, required: true },
  label: { type: String, required: true },
});
const store = useTrackerStore();
const { show, hide, hideSoon } = useRelicTip();

const ticked = computed(() => store.isTicked(props.tickKey));
const star = computed(() => (props.item.kind === 'relic' ? store.star(props.tickKey) : 0));
const glow = computed(() => qualityGlow(props.item.kind === 'relic' ? props.item.relic.quality : props.item.set.quality));
const awakened = computed(() => star.value === store.data.stars.length - 1);
const tier = computed(() => `var(--star-${star.value})`);
/** The badge's background: the tier colour, or the holographic gradient when awakened. */
const paint = computed(() => (awakened.value ? 'var(--star-holo)' : tier.value));
const boxStyle = computed(() => {
  if (!ticked.value) return null;
  if (awakened.value)
    return {
      borderColor: 'transparent',
      background: 'var(--star-holo-wash) padding-box, var(--star-holo) border-box',
      boxShadow: '0 0 10px color-mix(in oklab, var(--star-6) 75%, transparent)',
    };
  return {
    borderColor: tier.value,
    background: `color-mix(in oklab, ${tier.value} ${star.value ? 18 : 10}%, var(--color-surface))`,
  };
});

const box = () => ({ item: props.item, row: props.row, stat: props.stat, key: props.tickKey });
const open = (el) => show(box(), el);

// The press in progress: its pointer type, where it started, and whether it became a long press.
let press = { type: '', x: 0, y: 0, long: false };
let holdTimer = 0;
const endHold = () => clearTimeout(holdTimer);

function onPointerDown(e) {
  endHold();
  press = { type: e.pointerType, x: e.clientX, y: e.clientY, long: false };
  if (!isTouch(e.pointerType)) return;
  const el = e.currentTarget;
  holdTimer = setTimeout(() => {
    press.long = true;
    open(el);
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
  if (press.long) return; // the popover is open from the long press
  store.cycleTick(props.tickKey, props.item.kind === 'relic');
  // A mouse keeps the hovered popover open, showing the new star; on touch it would cover the next tap.
  if (isTouch(press.type)) hide();
  else open(e.currentTarget);
}
// No browser menu over a box. On touch, holding means "details"; with a mouse, a right-click steps the box back.
function onContextMenu(e) {
  e.preventDefault();
  if (isTouch(press.type)) return;
  store.stepBackTick(props.tickKey);
  open(e.currentTarget);
}
function onFocus(e) {
  // A tap focuses the box too: don't flash the popover for it.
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
    :class="ticked ? '' : 'border-line-strong bg-surface hover:border-accent-rail'"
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
      class="pointer-events-none absolute inset-0 -z-10 rounded-ctl transition-opacity"
      :class="ticked ? 'opacity-100' : 'opacity-30'"
      :style="{ background: glow }"
      aria-hidden="true"
    />
    <input
      :checked="ticked"
      type="checkbox"
      class="sr-only"
      :aria-label="star ? `${label}, ${awakened ? 'awakened' : `${star} star${star > 1 ? 's' : ''}`}` : label"
      @change="store.setTick(tickKey, $event.target.checked)"
      @focus="onFocus"
      @blur="hideSoon()"
      @keydown="onKey"
    />
    <img
      v-if="item.kind === 'relic'"
      :src="relicIcon(item.id)"
      alt=""
      width="64"
      height="55"
      loading="lazy"
      class="size-full object-contain p-0.5 transition"
      :class="{ 'opacity-45 grayscale': !ticked }"
    />
    <span v-else class="grid size-4/5 grid-cols-2 grid-rows-2 transition" :class="{ 'opacity-45 grayscale': !ticked }">
      <img
        v-for="id in item.set.relics.slice(0, 4)"
        :key="id"
        :src="relicIcon(id)"
        alt=""
        width="64"
        height="55"
        loading="lazy"
        class="size-full min-h-0 min-w-0 object-contain"
      />
    </span>
    <span
      v-if="ticked"
      class="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center gap-px rounded-[3px] px-1 font-mono text-[9px] leading-none font-semibold shadow-card"
      :style="{ background: paint, color: `var(--star-${star}-ink)` }"
      aria-hidden="true"
    >
      <FaIcon v-if="awakened" icon="star" class="text-[11px]" data-awakened-star />
      <template v-else-if="star">{{ star }}<FaIcon icon="star" class="text-[7px]" /></template>
      <FaIcon v-else icon="check" />
    </span>
  </label>
</template>
