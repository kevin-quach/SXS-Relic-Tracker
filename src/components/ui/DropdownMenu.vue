<script setup>
/**
 * A button that opens a small panel of options under (or beside) it, e.g. the Filter menu. The trigger slot gets
 * { open, toggle, attrs }: bind `attrs` to the button (aria-expanded, aria-controls) and call `toggle` on click.
 * The panel closes on a click outside, on Escape (focus goes back to the button) or when focus leaves it.
 *   placement: "bottom" (under the button, left-aligned; default), "bottom-end" (under it, right-aligned: a button at
 *              the right edge), "top" (above, centred) or "right" (beside it)
 *   wide: twice as wide (36rem), for a panel laid out in two columns (the Filter menu)
 *   fit: as wide as the button (at least 14rem), for a select-like button (MultiSelect)
 */
import { computed, ref } from 'vue';
import FadeTransition from './FadeTransition.vue';
import { useDismiss } from '../../composables/useDismiss.js';

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true }, // the panel's accessible name
  placement: { type: String, default: 'bottom' },
  wide: { type: Boolean, default: false },
  fit: { type: Boolean, default: false },
});

const root = ref(null);
const open = ref(false);

// Escape gives focus back to the button.
const dismiss = useDismiss(root, close, { onEscape: () => root.value?.querySelector('[aria-controls]')?.focus() });
function close() {
  open.value = false;
  dismiss.stop();
}
function toggle() {
  if (open.value) return close();
  open.value = true;
  dismiss.listen();
}
const onFocusOut = (e) => e.relatedTarget && !root.value?.contains(e.relatedTarget) && close();

const attrs = computed(() => ({ 'aria-expanded': String(open.value), 'aria-controls': props.id, 'aria-haspopup': 'true' }));
const PLACEMENT = {
  bottom: 'top-full left-0 mt-2',
  'bottom-end': 'top-full right-0 mt-2',
  top: 'bottom-full left-1/2 mb-3 -translate-x-1/2',
  right: 'top-1/2 left-full ml-3 -translate-y-1/2',
};
</script>

<template>
  <span ref="root" class="relative inline-flex" @focusout="onFocusOut">
    <slot name="trigger" :open="open" :toggle="toggle" :attrs="attrs" />
    <FadeTransition>
      <div
        v-if="open"
        :id="id"
        role="group"
        :aria-label="label"
        data-dropdown
        class="absolute z-40 max-w-[calc(100vw-16px)] rounded-card border border-line bg-surface p-4 text-left font-sans text-sm font-normal tracking-normal text-ink normal-case shadow-card"
        :class="[PLACEMENT[placement], fit ? 'w-full min-w-56' : wide ? 'w-[36rem]' : 'w-72']"
      >
        <slot :close="close" />
      </div>
    </FadeTransition>
  </span>
</template>
