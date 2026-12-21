<script setup>
/**
 * A filter as a row of toggle chips: All, then any quick picks, then one per option. All is pressed when nothing is
 * picked (which shows everything), and selecting it clears the picks. Each chip's content is the option's name (or
 * its `labels` entry), after whatever the default slot puts there for it (an icon, a swatch):
 * <template #default="{ option }">.
 *   perRow   option chips to a row (they grow to fill it): 3 for short names, 2 for long ones
 *   presets  quick picks, [{ name, options }], with All three to a row (two when that makes four): each picks exactly
 *            its options (emits set),
 *            and is pressed while exactly those are picked
 *   labels   { option: name } for options that aren't their own name (stat keys)
 *   item     each chip gets data-<item>="<option>" (All: "all"; a quick pick: its name), for tests
 *   size     "md" or "lg" (taller, for fingers: the Settings drawer)
 */
import { computed } from 'vue';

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
// All and the quick picks: three to a row, or two when there are four of them (so none sits alone on a row).
const presetRow = computed(() => (props.presets.length === 3 ? 2 : 3));
const chip = (on, perRow) => [
  'flex grow items-center justify-center gap-1.5 rounded-ctl border py-1 pr-2.5 pl-1.5 text-sm font-medium transition-colors',
  perRow === 3 ? 'basis-[30%]' : 'basis-[40%]',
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
      :class="chip(!picked.length, presets.length ? presetRow : perRow)"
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
      :class="chip(isPreset(p), presetRow)"
      @click="$emit('set', p.options)"
    >
      {{ p.name }}
    </button>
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
