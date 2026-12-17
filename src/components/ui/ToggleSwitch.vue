<script setup>
/** An on/off switch, with an optional visible label (give ariaLabel when there's none). Use with v-model. */
defineProps({
  label: { type: String, default: '' },
  ariaLabel: { type: String, default: undefined },
  /** "sm" is 70% of the normal size. */
  size: { type: String, default: 'md' },
});
const model = defineModel({ type: Boolean, default: false });
</script>

<template>
  <label class="flex min-h-8 cursor-pointer items-center gap-2 font-sans text-sm font-medium text-muted">
    <input
      v-model="model"
      type="checkbox"
      role="switch"
      class="switch"
      :class="{ 'switch-sm': size === 'sm' }"
      :aria-label="ariaLabel"
      :title="label ? undefined : ariaLabel"
    />
    {{ label }}
  </label>
</template>
