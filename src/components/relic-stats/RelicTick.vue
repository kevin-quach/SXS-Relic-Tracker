<script setup>
/**
 * A box with a relic (or set) bound to it: shows the relic's icon, or the set's four icons.
 * Greyed out until ticked. Hover or focus shows the details in RelicTooltip. Use with v-model.
 */
import { relicIcon } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';

const props = defineProps({
  item: { type: Object, required: true }, // from boxItem()
  row: { type: Object, required: true }, // the row type
  label: { type: String, required: true },
});
const model = defineModel({ type: Boolean, default: false });
const { show, hide } = useRelicTip();

const onEnter = (e) => show(props.item, props.row, e.currentTarget);
</script>

<template>
  <label
    class="relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-[1.5px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold"
    :class="model ? 'border-gold bg-gold-wash' : 'border-line-strong bg-surface hover:border-gold-rail'"
    @mouseenter="onEnter"
    @mouseleave="hide"
  >
    <input
      v-model="model"
      type="checkbox"
      class="sr-only"
      :aria-label="label"
      @focus="onEnter({ currentTarget: $event.target.parentElement })"
      @blur="hide"
    />
    <img
      v-if="item.kind === 'relic'"
      :src="relicIcon(item.id)"
      alt=""
      width="64"
      height="55"
      loading="lazy"
      class="size-full object-contain p-0.5 transition"
      :class="{ 'opacity-45 grayscale': !model }"
    />
    <span v-else class="grid size-full grid-cols-2 p-0.5 transition" :class="{ 'opacity-45 grayscale': !model }">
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
      v-if="model"
      class="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-gold text-[9px] text-surface shadow-card"
      aria-hidden="true"
    >
      <FaIcon icon="check" />
    </span>
  </label>
</template>
