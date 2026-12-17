<script setup>
/** An on/off switch, with an optional visible label (give ariaLabel when there's none). Use with v-model. */
defineProps({
  label: { type: String, default: '' },
  ariaLabel: { type: String, default: undefined },
  /** Black-and-white switch and white label, for a dark or coloured background (e.g. a region banner). */
  onDark: { type: Boolean, default: false },
  /** "sm" is 70% of the normal size. */
  size: { type: String, default: 'md' },
});
const model = defineModel({ type: Boolean, default: false });
</script>

<template>
  <label
    class="flex min-h-8 cursor-pointer items-center gap-2 font-sans text-sm font-medium"
    :class="onDark ? 'text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]' : 'text-muted'"
  >
    <input
      v-model="model"
      type="checkbox"
      role="switch"
      class="switch"
      :class="{ 'switch-on-dark': onDark, 'switch-sm': size === 'sm' }"
      :aria-label="ariaLabel"
      :title="label ? undefined : ariaLabel"
    />
    {{ label }}
  </label>
</template>
