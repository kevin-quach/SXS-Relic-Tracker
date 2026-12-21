<script setup>
/**
 * One relic or set bonus on the share page: the tracker's box look (RelicFace), dimmed until collected, its stars
 * on a badge. Nothing to change: it's a button only for its details (RelicPopover, read-only through the page's
 * useTrackerView): hover or focus with a mouse or keyboard shows them next to it, a tap on a touch screen opens them
 * as the relic sheet, as in the tracker.
 *   box: a snapshot box (buildSnapshot)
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
const item = computed(() => boxItem(data, props.box.seriesId, props.box.rowKey, props.box.statKey, props.box.j));
const row = computed(() => data.rowType[props.box.rowKey]);
const stat = computed(() => data.stats.find((s) => s.key === props.box.statKey));
const boxStyle = computed(() => item.value && faceBoxStyle(item.value, props.box.on, props.box.on && props.box.star === max));
// Outlined while its details are in the relic sheet, which stays put: so it's clear which box they're about.
const inSheet = computed(() => tip.value?.sheet && tip.value.key === props.box.key);

const name = computed(() => (item.value?.kind === 'relic' ? item.value.relic.name : item.value?.set.name) ?? row.value.label);
const status = computed(() => {
  if (!props.box.on) return 'not collected';
  if (props.box.kind === 'set' || !props.box.star) return 'collected';
  return starLabel(props.box.star, max).toLowerCase();
});
const label = computed(() => `${name.value}, ${stat.value.label} ${row.value.label.toLowerCase()}: ${status.value}`);

let pointer = '';
const tipBox = () => ({ item: item.value, row: row.value, stat: stat.value, key: props.box.key });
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
    :class="[box.on ? '' : 'border-line-strong bg-surface', inSheet && 'outline-2 outline-offset-2 outline-accent']"
    :style="boxStyle"
    :aria-label="label"
    data-relic-box
    data-share-box
    :data-collected="box.on || null"
    @pointerdown="pointer = $event.pointerType"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @click="onClick"
    @focus="onFocus"
    @blur="hideSoon()"
    @contextmenu.prevent
  >
    <RelicFace v-if="item" :item="item" :ticked="box.on" :star="box.star" :max="max" />
  </button>
</template>
