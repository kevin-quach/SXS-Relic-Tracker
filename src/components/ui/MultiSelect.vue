<script setup>
/**
 * A select that picks several options: a button styled like NativeSelect (its text says what's picked: the
 * placeholder for none, an option's or a preset's name, else "3 stats") opening a DropdownMenu panel of checkboxes
 * (CheckBox): All (checked when none is picked; picks none), the presets (e.g. Offense, Survival: checked when the
 * pick is exactly theirs; selecting one picks just those), a divider, then the options under their groups' headings.
 * Nothing picked means everything shows, as in ChipFilter. With a mouse, an option's row shows **Only** at its right
 * while hovered (and, while the keyboard is in use, while its row has focus, so Tab reaches it), as Google Flights' airline filter does:
 * selecting it picks just that option (set([key])). Not on touch, where nothing hovers.
 *   groups    [{ label, options }] (option keys)
 *   picked    the picked keys
 *   presets   [{ name, label?, options }], as ChipFilter's
 *   labels    { key: text } (else the key)
 *   noun      what an option is, plural ("stats"), for the button's count
 * Emits toggle(key), clear() and set(keys) (a preset, or an option's Only). Its border is the cards' colour (`line`), as the Collection
 * Tracker's other fields (its only user).
 */
import { computed, ref } from 'vue';
import DropdownMenu from './DropdownMenu.vue';
import CheckBox from './CheckBox.vue';
import { hasTouch } from '../../composables/media.js';

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true }, // the control's accessible name
  groups: { type: Array, required: true },
  picked: { type: Array, required: true },
  presets: { type: Array, default: () => [] },
  labels: { type: Object, default: () => ({}) },
  placeholder: { type: String, default: 'All' },
  noun: { type: String, default: 'picked' },
  size: { type: String, default: 'md' },
});
const emit = defineEmits(['toggle', 'clear', 'set']);

const name = (key) => props.labels[key] ?? key;
const same = (a, b) => a.length === b.length && a.every((k) => b.includes(k));
const presetOn = (p) => props.picked.length > 0 && same(p.options, props.picked);
const text = computed(() => {
  const n = props.picked.length;
  if (!n) return props.placeholder;
  if (n === 1) return name(props.picked[0]);
  const p = props.presets.find(presetOn);
  return p ? (p.label ?? p.name) : `${n} ${props.noun}`;
});
// The box flips itself on a click; put it back so it only ever shows `picked` (Vue sets it when that changes).
const act = (e, now, fn) => {
  e.target.checked = now;
  fn();
};
const ROW = 'group flex cursor-pointer items-center gap-2.5 rounded-xs px-2 py-1.5 hover:bg-raised pointer-coarse:min-h-11';
// Only: hidden (and out of the tab order) until its row is hovered, or, while the keyboard is in use, until its row
// has focus. A click on a box focuses it too, so with the mouse it follows the hover alone (else it stayed up after the
// mouse moved on). (:focus-visible won't do: Chrome drops the focus as Tab moves it from the box to a button that only
// shows while the box has it.)
const keyboard = ref(false);
const ONLY =
  'invisible -my-1 ml-auto rounded-xs px-1.5 py-0.5 text-xs font-semibold text-muted group-hover:visible hover:bg-surface hover:text-ink';
</script>

<template>
  <DropdownMenu :id="id" :label="label" fit class="w-full">
    <template #trigger="{ toggle, attrs, open }">
      <button
        type="button"
        v-bind="attrs"
        :aria-label="`${label}: ${text}`"
        class="relative flex w-full cursor-pointer items-center rounded-ctl border bg-surface pr-9 pl-3 text-left text-sm text-ink hover:border-accent-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        :class="[size === 'lg' ? 'h-11' : 'h-9', open ? 'border-accent-rail' : 'border-line']"
        @click="toggle"
      >
        <span class="truncate">{{ text }}</span>
        <FaIcon
          icon="chevron-down"
          class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted transition-transform"
          :class="{ 'rotate-180': open }"
          aria-hidden="true"
        />
      </button>
    </template>
    <div
      class="-m-2 flex max-h-[min(24rem,60vh)] flex-col overflow-y-auto p-1"
      data-multi-select
      @pointerdown="keyboard = false"
      @keydown="keyboard = true"
    >
      <label :class="ROW">
        <CheckBox :checked="!picked.length" data-option="all" @change="act($event, !picked.length, () => emit('clear'))" />All
      </label>
      <label v-for="p in presets" :key="p.name" :class="ROW">
        <CheckBox :checked="presetOn(p)" :data-option="p.name" @change="act($event, presetOn(p), () => (presetOn(p) ? emit('clear') : emit('set', [...p.options])))" />{{ p.label ?? p.name }}
      </label>
      <hr v-if="presets.length" class="my-1.5 border-line" />
      <template v-for="g in groups" :key="g.label">
        <p v-if="groups.length > 1" class="eyebrow px-2 pt-2 pb-1">{{ g.label }}</p>
        <label v-for="o in g.options" :key="o" :class="ROW">
          <CheckBox :checked="picked.includes(o)" :data-option="o" @change="act($event, picked.includes(o), () => emit('toggle', o))" />{{ name(o) }}
          <button
            v-if="!hasTouch"
            type="button"
            :class="[ONLY, { 'group-focus-within:visible': keyboard }]"
            :aria-label="`Only ${name(o)}`"
            :data-only="o"
            @click.prevent="emit('set', [o])"
          >
            Only
          </button>
        </label>
      </template>
    </div>
  </DropdownMenu>
</template>
