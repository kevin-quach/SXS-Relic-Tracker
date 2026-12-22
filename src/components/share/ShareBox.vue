<script setup>
/**
 * One relic or set on the share page: the tracker's box look (RelicFace), dimmed until collected, its stars on a
 * badge. A set is one box for its three bonuses: its badge is the highest collected, in the relics' terms (a check
 * for Complete set, 3★ for 3-star, the awakened star for Awakened; a higher one comes with the lower ones), and its
 * details list all three. Nothing to change: it's a button only for its details (RelicPopover, read-only through the
 * page's useTrackerView): hover or focus with a mouse or keyboard shows them next to it, a tap on a touch screen opens
 * them as the relic sheet, as in the tracker.
 *   box: a snapshot relic or set (buildSnapshot)
 */
import { computed } from 'vue';
import { boxItem, data } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { isTouch } from '../../composables/useTouch.js';
import { maxStar } from '../../core/model.js';
import { starLabel } from '../../core/format.js';
import RelicFace, { faceBoxStyle } from '../relic-stats/RelicFace.vue';

const props = defineProps({ box: { type: Object, required: true } });
const { tip, show, hideSoon } = useRelicTip();

const max = maxStar(data);
// A set's tier as a relic's stars, for its badge: by its row's last letter (ls, l3, la).
const TIER_STAR = { s: 0, 3: 3, a: max };
const isSet = computed(() => !!props.box.tiers);
// What the face shows: a relic's own box, or a set's highest collected bonus (else its first).
const shown = computed(() => (isSet.value ? props.box.tiers[Math.max(0, props.box.top)] : props.box));
const on = computed(() => (isSet.value ? props.box.top >= 0 : props.box.on));
const star = computed(() => (isSet.value ? (on.value ? TIER_STAR[shown.value.rowKey.at(-1)] : 0) : props.box.star));
const item = computed(() => boxItem(data, shown.value.seriesId, shown.value.rowKey, shown.value.statKey, shown.value.j));
const row = computed(() => data.rowType[shown.value.rowKey]);
const stat = computed(() => data.stats.find((s) => s.key === shown.value.statKey));
const boxStyle = computed(() => item.value && faceBoxStyle(item.value, on.value, on.value && star.value === max));
// Outlined while its details are in the relic sheet, which stays put: so it's clear which box they're about.
const inSheet = computed(() => tip.value?.sheet && tip.value.key === props.box.key);

const name = computed(() => (item.value?.kind === 'relic' ? item.value.relic.name : item.value?.set.name) ?? row.value.label);
const status = computed(() => {
  if (!props.box.on) return 'not collected';
  if (!props.box.star) return 'collected';
  return starLabel(props.box.star, max).toLowerCase();
});
// A set: "Ode to Zephyr set: 2 of 3 bonuses collected (Complete set, 3-star)".
const setStatus = () => {
  const got = props.box.tiers.filter((t) => t.on).map((t) => t.label);
  return `${got.length} of ${props.box.tiers.length} bonuses collected${got.length ? ` (${got.join(', ')})` : ''}`;
};
const label = computed(() =>
  isSet.value ? `${name.value} set: ${setStatus()}` : `${name.value}, ${stat.value.label} ${row.value.label.toLowerCase()}: ${status.value}`,
);

let pointer = '';
const tipBox = () => ({ item: item.value, row: row.value, stat: stat.value, key: props.box.key, tiers: props.box.tiers });
const open = (el, sheet = false) => item.value && show(tipBox(), el, { sheet });
const onEnter = (e) => e.pointerType === 'mouse' && open(e.currentTarget);
const onLeave = (e) => e.pointerType === 'mouse' && hideSoon();
// A tap opens the sheet; a click (or Enter / Space) shows it next to the box, as hovering does.
const onClick = (e) => open(e.currentTarget, isTouch(pointer));
const onFocus = (e) => !isTouch(pointer) && e.currentTarget.matches(':focus-visible') && open(e.currentTarget);
</script>

<template>
  <button
    type="button"
    class="relative isolate flex size-(--relic-box) shrink-0 cursor-default items-center justify-center rounded-ctl border-[1.5px] select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:size-[max(var(--relic-box),2.75rem)]"
    :class="[on ? '' : 'border-line-strong bg-surface', inSheet && 'outline-2 outline-offset-2 outline-accent']"
    :style="boxStyle"
    :aria-label="label"
    data-relic-box
    data-share-box
    :data-collected="on || null"
    :data-share-set="isSet || null"
    @pointerdown="pointer = $event.pointerType"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @click="onClick"
    @focus="onFocus"
    @blur="hideSoon()"
    @contextmenu.prevent
  >
    <RelicFace v-if="item" :item="item" :ticked="on" :star="star" :max="max" />
  </button>
</template>
