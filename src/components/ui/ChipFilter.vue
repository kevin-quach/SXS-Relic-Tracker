<script setup>
/**
 * A filter as a row of toggle chips: All, then any quick picks, then one per option. All is pressed when nothing is
 * picked (which shows everything), and selecting it clears the picks. Each chip's content is the option's name (or
 * its `labels` entry), after whatever the default slot puts there for it (an icon, a swatch):
 * <template #default="{ option }">.
 *   perRow   option chips to a row, each an equal share of it: 3 for short names, 2 for long ones. A chip left over
 *            on the last row keeps that size rather than stretching, so every option chip is the same width
 *   presets  quick picks, [{ name, label, options }]: each picks exactly its options (emits set), and is pressed
 *            while exactly those are picked; it reads `label` (or its name). They follow All, and a divider line comes
 *            before the options. All and the quick picks are sized like the option chips
 *   labels   { option: name } for options that aren't their own name (stat keys)
 *   item     each chip gets data-<item>="<option>" (All: "all"; a quick pick: its name), for tests
 *   size     "md" or "lg" (taller, for fingers: the Settings drawer)
 */

const props = defineProps({
  options: { type: Array, required: true },
  picked: { type: Array, required: true },
  perRow: { type: Number, default: 3 },
  presets: { type: Array, default: () => [] },
  labels: { type: Object, default: null },
  item: { type: String, required: true },
  size: { type: String, default: 'md' },
});
defineEmits(['toggle', 'clear', 'set']);

const isPreset = (p) => p.options.length === props.picked.length && p.options.every((o) => props.picked.includes(o));
// A chip's width: its share of the row, less its share of the gaps (gap-1.5 between chips).
const WIDTH = { 1: 'w-full', 2: 'w-[calc((100%-0.375rem)/2)]', 3: 'w-[calc((100%-0.75rem)/3)]' };
const chip = (on, perRow) => [
  'flex items-center justify-center gap-1.5 rounded-ctl border py-1 pr-2.5 pl-1.5 text-sm font-medium transition-colors',
  WIDTH[perRow] ?? WIDTH[3],
  props.size === 'lg' ? 'min-h-9' : 'min-h-8',
  on ? 'pressed' : 'border-line text-muted hover:border-muted hover:text-ink',
];
</script>

<template>
  <div class="flex flex-wrap gap-1.5">
    <button
      type="button"
      :aria-pressed="String(!picked.length)"
      v-bind="{ [`data-${item}`]: 'all' }"
      :class="chip(!picked.length, perRow)"
      @click="$emit('clear')"
    >
      All
    </button>
    <button
      v-for="p in presets"
      :key="p.name"
      type="button"
      :aria-pressed="String(isPreset(p))"
      v-bind="{ [`data-${item}`]: p.name }"
      :class="chip(isPreset(p), perRow)"
      @click="$emit('set', p.options)"
    >
      {{ p.label ?? p.name }}
    </button>
    <span v-if="presets.length" class="my-0.5 h-px basis-full bg-line" aria-hidden="true" data-chip-rule />
    <button
      v-for="o in options"
      :key="o"
      type="button"
      :aria-pressed="String(picked.includes(o))"
      v-bind="{ [`data-${item}`]: o }"
      :class="chip(picked.includes(o), perRow)"
      @click="$emit('toggle', o)"
    >
      <slot :option="o" />{{ labels?.[o] ?? o }}
    </button>
  </div>
</template>
