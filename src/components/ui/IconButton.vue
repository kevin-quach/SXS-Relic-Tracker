<script setup>
/**
 * A round button that shows only an icon. The label is used for screen readers and shown in a
 * tooltip on hover and keyboard focus.
 *   tooltip: "right" (default) or "top"
 *   pressed: true/false makes it a toggle button with aria-pressed
 */
defineOptions({ inheritAttrs: false });
defineProps({
  icon: { type: [String, Array], default: '' },
  label: { type: String, required: true },
  tooltip: { type: String, default: 'right' },
  pressed: { type: Boolean, default: undefined },
  text: { type: String, default: '' }, // shown in place of the icon, e.g. "M"
});
</script>

<template>
  <span class="group relative inline-flex">
    <button
      v-bind="$attrs"
      type="button"
      :aria-label="label"
      :aria-pressed="pressed === undefined ? undefined : String(pressed)"
      class="flex size-10 items-center justify-center rounded-full transition-colors disabled:cursor-default disabled:opacity-40"
      :class="pressed ? 'bg-accent-wash text-accent ring-1 ring-accent-rail' : 'text-muted hover:enabled:bg-raised hover:enabled:text-ink'"
    >
      <span v-if="text" class="text-sm font-bold" aria-hidden="true">{{ text }}</span>
      <FaIcon v-else :icon="icon" class="text-[15px]" />
    </button>
    <span
      role="tooltip"
      aria-hidden="true"
      class="pointer-events-none absolute z-20 rounded-md bg-ink px-2 py-1 text-xs font-semibold whitespace-nowrap text-surface opacity-0 shadow-card transition-opacity duration-100 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100"
      :class="tooltip === 'top' ? 'bottom-full left-1/2 mb-2 -translate-x-1/2' : 'top-1/2 left-full ml-2.5 -translate-y-1/2'"
    >
      {{ label }}
    </span>
  </span>
</template>
