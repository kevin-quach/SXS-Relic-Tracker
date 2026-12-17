<script setup>
import { computed } from 'vue';
import TickBox from '../ui/TickBox.vue';
import NumberInput from '../ui/NumberInput.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { MAX_COUNT, cellKey } from '../../core/model.js';

const props = defineProps({
  series: { type: Object, required: true },
  rowType: { type: Object, required: true },
  stat: { type: Object, required: true },
});
const store = useTrackerStore();

const id = computed(() => cellKey(props.series.id, props.rowType.key, props.stat.key));
const n = computed(() => store.count(props.series.id, props.rowType.key, props.stat.key));
const tickLabel = (j) => `${props.series.name}, ${props.rowType.fullName}, ${props.stat.label} ${j + 1} of ${n.value}`;
</script>

<template>
  <!-- Cells with no boxes are hidden, except in edit mode where every stat can be given boxes. -->
  <div v-if="n || store.editMode" class="flex items-center gap-1.5">
    <span class="mr-0.5 text-[13px] text-muted">{{ stat.label }}</span>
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
    <template v-else>
      <TickBox
        v-for="j in n"
        :key="j"
        :model-value="store.isTicked(`${id}-${j - 1}`)"
        :label="tickLabel(j - 1)"
        @update:model-value="store.setTick(`${id}-${j - 1}`, $event)"
      />
    </template>
  </div>
</template>
