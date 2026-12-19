<script setup>
/**
 * A filter as a row of toggle chips: All, then one per option. All is pressed when nothing is picked (which shows
 * everything), and selecting it clears the picks. Each chip's content is the option's name, after whatever the
 * default slot puts there for it (an icon, a swatch): <template #default="{ option }">.
 *   perRow  chips to a row (they grow to fill it): 3 for short names, 2 for long ones
 *   item    each chip gets data-<item>="<option>" (All: "all"), for tests
 *   size    "md" or "lg" (taller, for fingers: the Settings drawer)
 */
defineProps({
  options: { type: Array, required: true },
  picked: { type: Array, required: true },
  perRow: { type: Number, default: 3 },
  item: { type: String, required: true },
  size: { type: String, default: 'md' },
});
defineEmits(['toggle', 'clear']);
</script>

<template>
  <div class="flex flex-wrap gap-1.5">
    <button
      v-for="o in ['all', ...options]"
      :key="o"
      type="button"
      :aria-pressed="String(o === 'all' ? !picked.length : picked.includes(o))"
      v-bind="{ [`data-${item}`]: o }"
      class="flex grow items-center justify-center gap-1.5 rounded-ctl border py-1 pr-2.5 pl-1.5 text-sm font-medium transition-colors"
      :class="[
        perRow === 3 ? 'basis-[30%]' : 'basis-[40%]',
        size === 'lg' ? 'min-h-9' : 'min-h-8',
        (o === 'all' ? !picked.length : picked.includes(o)) ? 'pressed' : 'border-line text-muted hover:border-muted hover:text-ink',
      ]"
      @click="o === 'all' ? $emit('clear') : $emit('toggle', o)"
    >
      <template v-if="o === 'all'">All</template>
      <template v-else><slot :option="o" />{{ o }}</template>
    </button>
  </div>
</template>
