<script setup>
/** An on/off switch with a visible label. Use with v-model. */
defineProps({
  label: { type: String, required: true },
  ariaLabel: { type: String, default: undefined },
});
const model = defineModel({ type: Boolean, default: false });
</script>

<template>
  <label class="flex min-h-8 cursor-pointer items-center gap-2 font-sans text-sm font-medium text-muted">
    <input v-model="model" type="checkbox" role="switch" class="switch" :aria-label="ariaLabel" />
    {{ label }}
  </label>
</template>
