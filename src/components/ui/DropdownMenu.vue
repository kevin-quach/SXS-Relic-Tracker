<script setup>
/**
 * A button that opens a small panel of options under (or beside) it, e.g. the Filter menu. The trigger slot gets
 * { open, toggle, attrs }: bind `attrs` to the button (aria-expanded, aria-controls) and call `toggle` on click.
 * The panel closes on a click outside, on Escape (focus goes back to the button) or when focus leaves it.
 *   placement: "bottom" (under the button, left-aligned; default), "top" (above, centred) or "right" (beside it)
 *   width: the panel's width class (w-72 by default)
 */
import { computed, onBeforeUnmount, ref } from 'vue';

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true }, // the panel's accessible name
  placement: { type: String, default: 'bottom' },
  width: { type: String, default: 'w-72' },
});

const root = ref(null);
const open = ref(false);

function onOutside(e) {
  if (!root.value?.contains(e.target)) close();
}
function onKey(e) {
  if (e.key !== 'Escape') return;
  close();
  root.value?.querySelector('[aria-controls]')?.focus();
}
function close() {
  open.value = false;
  document.removeEventListener('pointerdown', onOutside, true);
  document.removeEventListener('keydown', onKey);
}
function toggle() {
  if (open.value) return close();
  open.value = true;
  document.addEventListener('pointerdown', onOutside, true);
  document.addEventListener('keydown', onKey);
}
const onFocusOut = (e) => e.relatedTarget && !root.value?.contains(e.relatedTarget) && close();
onBeforeUnmount(close);

const attrs = computed(() => ({ 'aria-expanded': String(open.value), 'aria-controls': props.id, 'aria-haspopup': 'true' }));
const PLACEMENT = {
  bottom: 'top-full left-0 mt-2',
  top: 'bottom-full left-1/2 mb-3 -translate-x-1/2',
  right: 'top-1/2 left-full ml-3 -translate-y-1/2',
};
</script>

<template>
  <span ref="root" class="relative inline-flex" @focusout="onFocusOut">
    <slot name="trigger" :open="open" :toggle="toggle" :attrs="attrs" />
    <Transition
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
      enter-active-class="transition-opacity duration-150"
      leave-active-class="transition-opacity duration-100"
    >
      <div
        v-if="open"
        :id="id"
        role="group"
        :aria-label="label"
        data-dropdown
        class="absolute z-40 max-w-[calc(100vw-16px)] rounded-card border border-line bg-surface p-4 text-left font-sans text-sm font-normal tracking-normal text-ink normal-case shadow-card"
        :class="[PLACEMENT[placement], width]"
      >
        <slot :close="close" />
      </div>
    </Transition>
  </span>
</template>
