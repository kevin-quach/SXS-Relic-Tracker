<script setup>
/**
 * A round button that shows only an icon. The label is used for screen readers and shown in a
 * tooltip on hover and keyboard focus.
 *   tooltip: "right" (default), "top" or "none" (e.g. while its menu is open)
 *   pressed: true/false makes it a toggle button with aria-pressed
 *   active: the pressed look without aria-pressed, e.g. for a menu button whose menu is open or has filters on
 */
import HoverLabel from './HoverLabel.vue';

defineOptions({ inheritAttrs: false });
defineProps({
  icon: { type: [String, Array], default: '' },
  label: { type: String, required: true },
  tooltip: { type: String, default: 'right' },
  pressed: { type: Boolean, default: undefined },
  active: { type: Boolean, default: false },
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
      class="flex size-10 items-center justify-center rounded-ctl border transition-colors disabled:cursor-default disabled:opacity-40"
      :class="pressed || active ? 'pressed' : 'border-transparent text-muted hover:enabled:bg-raised hover:enabled:text-ink'"
    >
      <span v-if="text" class="text-sm font-bold" aria-hidden="true">{{ text }}</span>
      <FaIcon v-else :icon="icon" class="text-[15px]" />
    </button>
    <HoverLabel v-if="tooltip !== 'none'" :placement="tooltip">{{ label }}</HoverLabel>
  </span>
</template>
