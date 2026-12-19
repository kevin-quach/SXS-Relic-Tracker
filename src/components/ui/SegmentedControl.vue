<script setup>
/**
 * A button group where one choice is always pressed (aria-pressed), e.g. Cards | Table or S | M | L.
 * Name it with aria-labelledby or aria-label (passed through to the group).
 *   options  [{ key, label, name?, icon? }]: label is shown; name (if given) is the accessible name and tooltip
 *   size     "md" or "lg" (taller, for fingers: the phone drawer). It always fills its container's width, a
 *            longer label getting a wider button. Labels never wrap: keep them short.
 *   item     each button gets a `data-<item>` attribute (for tests and styling hooks)
 */
const model = defineModel({ type: String, required: true });
defineProps({
  options: { type: Array, required: true },
  size: { type: String, default: 'md' },
  item: { type: String, default: 'option' },
});
</script>

<template>
  <div
    role="group"
    class="flex w-full gap-0.5 rounded-ctl border border-line bg-surface p-1 text-sm font-semibold">
    <button
      v-for="o in options"
      :key="o.key"
      type="button"
      :aria-pressed="String(model === o.key)"
      :aria-label="o.name"
      :title="o.name"
      v-bind="{ [`data-${item}`]: o.key }"
      class="flex flex-auto items-center justify-center gap-1.5 rounded-xs border px-2 whitespace-nowrap transition-colors"
      :class="[
        size === 'lg' ? 'h-9' : 'h-8',
        model === o.key ? 'pressed' : 'border-transparent text-muted hover:bg-raised hover:text-ink',
      ]"
      @click="model = o.key"
    >
      <FaIcon v-if="o.icon" :icon="o.icon" class="text-[12px]" aria-hidden="true" />
      {{ o.label }}
    </button>
  </div>
</template>
