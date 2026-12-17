<script setup>
import { computed } from 'vue';
import NumberInput from '../ui/NumberInput.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  row: { type: String, required: true },
  stat: { type: String, required: true },
  label: { type: String, required: true },
});
const store = useTrackerStore();
const value = computed(() => store.rate(props.row, props.stat));
</script>

<template>
  <label class="flex flex-col justify-between gap-1 text-[13.5px] leading-tight text-muted">
    {{ label }}
    <span class="flex items-center gap-1.5 text-ink">
      <NumberInput
        :value="value"
        min="0"
        step="0.1"
        inputmode="decimal"
        class="h-9 w-full"
        :class="{ 'border-dashed! border-warn!': value == null }"
        @commit="store.setValue(row, stat, $event)"
      />%
    </span>
  </label>
</template>
