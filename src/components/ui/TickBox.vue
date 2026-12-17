<script setup>
/** One relic or set box. Use with v-model. */
defineProps({ label: { type: String, required: true } });
const model = defineModel({ type: Boolean, default: false });
</script>

<template>
  <label class="flex">
    <input v-model="model" type="checkbox" class="tick-box size-8 sm:size-[22px]" :aria-label="label" />
  </label>
</template>
