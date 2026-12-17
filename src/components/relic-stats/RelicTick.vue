<script setup>
/**
 * A box with a relic (or set) bound to it: shows the relic's icon, or the set's four icons.
 * Greyed out until ticked; a ticked relic with stars takes its star tier's colour and a star badge.
 * Hover or focus opens RelicPopover, where stars are set. With the box focused, keys 0–6 set stars too.
 */
import { computed } from 'vue';
import { qualityGlow, relicIcon } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  item: { type: Object, required: true }, // from boxItem()
  row: { type: Object, required: true }, // the row type
  stat: { type: Object, required: true },
  tickKey: { type: String, required: true },
  label: { type: String, required: true },
});
const store = useTrackerStore();
const { show, hideSoon } = useRelicTip();

const ticked = computed(() => store.isTicked(props.tickKey));
const star = computed(() => (props.item.kind === 'relic' ? store.star(props.tickKey) : 0));
const tier = computed(() => (star.value ? `var(--color-star-${star.value})` : 'var(--color-accent)'));
const glow = computed(() => qualityGlow(props.item.kind === 'relic' ? props.item.relic.quality : props.item.set.quality));
const awakened = computed(() => star.value === store.data.stars.length - 1);

const box = () => ({ item: props.item, row: props.row, stat: props.stat, key: props.tickKey });
const open = (el) => show(box(), el);

function onKey(e) {
  if (props.item.kind !== 'relic' || !/^[0-9]$/.test(e.key)) return;
  e.preventDefault();
  store.setStar(props.tickKey, +e.key);
  open(e.target.parentElement);
}
</script>

<template>
  <label
    class="relative isolate flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-[1.5px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
    :class="ticked ? '' : 'border-line-strong bg-surface hover:border-accent-rail'"
    :style="
      ticked
        ? {
            borderColor: tier,
            background: `color-mix(in oklab, ${tier} ${star ? 16 : 10}%, var(--color-surface))`,
            boxShadow: awakened ? `0 0 0 2px color-mix(in oklab, ${tier} 35%, transparent), 0 0 10px ${tier}` : null,
          }
        : null
    "
    data-relic-box
    @mouseenter="open($event.currentTarget)"
    @mouseleave="hideSoon()"
    @click="open($event.currentTarget)"
  >
    <span
      class="pointer-events-none absolute inset-0 -z-10 rounded-lg transition-opacity"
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
      @focus="open($event.target.parentElement)"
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
    <span v-else class="grid size-full grid-cols-2 p-0.5 transition" :class="{ 'opacity-45 grayscale': !ticked }">
      <img
        v-for="id in item.set.relics.slice(0, 4)"
        :key="id"
        :src="relicIcon(id)"
        alt=""
        width="64"
        height="55"
        loading="lazy"
        class="size-full object-contain"
      />
    </span>
    <span
      v-if="ticked"
      class="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center gap-px rounded-full px-1 font-mono text-[9px] leading-none font-semibold text-surface shadow-card"
      :style="{ background: tier }"
      aria-hidden="true"
    >
      <template v-if="awakened">AWK</template>
      <template v-else-if="star">{{ star }}<FaIcon icon="star" class="text-[7px]" /></template>
      <FaIcon v-else icon="check" />
    </span>
  </label>
</template>
