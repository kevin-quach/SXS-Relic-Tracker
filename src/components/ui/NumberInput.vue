<script setup>
/**
 * A number field that commits on change (blur / Enter), not on every keystroke.
 * The parent cleans the value; afterwards the field shows the cleaned value even
 * if it is the same as before (e.g. typing 40 when the max is 12).
 */
import { nextTick } from 'vue';

const props = defineProps({
  value: { type: [Number, String, null], default: null },
  blankZero: { type: Boolean, default: false },
});
const emit = defineEmits(['commit']);

const shown = () => (props.value == null || (props.blankZero && !props.value) ? '' : String(props.value));

function onChange(e) {
  emit('commit', e.target.value);
  nextTick(() => {
    e.target.value = shown();
  });
}
</script>

<template>
  <input type="number" class="number-field" :value="shown()" @change="onChange" />
</template>
