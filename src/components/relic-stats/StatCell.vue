<script setup>
import { computed } from 'vue';
import StatBox from './StatBox.vue';
import NumberInput from '../ui/NumberInput.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { MAX_COUNT } from '../../core/model.js';

const props = defineProps({
  series: { type: Object, required: true },
  rowType: { type: Object, required: true },
  stat: { type: Object, required: true },
  bare: { type: Boolean, default: false }, // in the table: no stat name (the column says it), boxes centred
});
const store = useTrackerStore();

const n = computed(() => store.count(props.series.id, props.rowType.key, props.stat.key));
// The boxes left by the element filter (all of them when nothing is picked), by index.
const shown = computed(() =>
  Array.from({ length: n.value }, (_, j) => j).filter((j) =>
    store.boxShown(props.series.id, props.rowType.key, props.stat.key, j),
  ),
);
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
      <StatBox v-for="j in shown" :key="j" :series="series" :row-type="rowType" :stat="stat" :j="j" />
    </span>
  </div>
  <span v-else-if="bare" class="block text-center text-faint" aria-hidden="true">–</span>
</template>
