<script setup>
import { computed } from 'vue';
import TickBox from '../ui/TickBox.vue';
import RelicTick from './RelicTick.vue';
import NumberInput from '../ui/NumberInput.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { MAX_COUNT, cellKey } from '../../core/model.js';
import { boxItem } from '../../data/index.js';

const props = defineProps({
  series: { type: Object, required: true },
  rowType: { type: Object, required: true },
  stat: { type: Object, required: true },
  bare: { type: Boolean, default: false }, // in the table: no stat name (the column says it), boxes centred
});
const store = useTrackerStore();

const id = computed(() => cellKey(props.series.id, props.rowType.key, props.stat.key));
const n = computed(() => store.count(props.series.id, props.rowType.key, props.stat.key));
// The relic or set behind each box (null for a box with none, e.g. one added in edit mode).
const items = computed(() =>
  Array.from({ length: n.value }, (_, j) => boxItem(store.data, props.series.id, props.rowType.key, props.stat.key, j)),
);
// The boxes left by the element filter (all of them when nothing is picked), each with its index j.
const shown = computed(() =>
  items.value
    .map((item, j) => ({ item, j }))
    .filter(({ j }) => store.boxShown(props.series.id, props.rowType.key, props.stat.key, j)),
);
const tickLabel = (j) => {
  const item = items.value[j];
  const name = item ? `${item.relic?.name ?? item.set.name}, ` : '';
  return `${name}${props.series.name}, ${props.rowType.fullName}, ${props.stat.label} ${j + 1} of ${n.value}`;
};
</script>

<template>
  <!-- Cells with no boxes (or none left by the element filter) are hidden (a dash in the table), except in edit
       mode where every stat can be given boxes. -->
  <!-- On phones the card row stacks its stats, so the name takes a fixed, narrow width to line the boxes up
       (two-word names like Healing Boost wrap onto two lines). -->
  <div v-if="shown.length || store.editMode" class="flex items-center gap-1.5" :class="{ 'flex-wrap justify-center': bare }">
    <span v-if="!bare" class="mr-0.5 w-18 shrink-0 text-[13px] leading-tight text-muted sm:w-auto sm:leading-normal">{{ stat.label }}</span>
    <NumberInput
      v-if="store.editMode"
      :value="n"
      blank-zero
      min="0"
      :max="MAX_COUNT"
      inputmode="numeric"
      class="h-9 w-14 sm:h-8"
      :aria-label="`${series.name} ${rowType.label} ${stat.label} count`"
      @commit="store.setCount(series.id, rowType.key, stat.key, $event)"
    />
    <span v-else class="flex flex-wrap gap-1.5" :class="{ 'justify-center': bare }">
      <template v-for="{ item, j } in shown" :key="j">
        <RelicTick
          v-if="item"
          :item="item"
          :row="rowType"
          :stat="stat"
          :tick-key="`${id}-${j}`"
          :label="tickLabel(j)"
        />
        <TickBox
          v-else
          :model-value="store.isTicked(`${id}-${j}`)"
          :label="tickLabel(j)"
          @update:model-value="store.setTick(`${id}-${j}`, $event)"
        />
      </template>
    </span>
  </div>
  <span v-else-if="bare" class="block text-center text-faint" aria-hidden="true">–</span>
</template>
