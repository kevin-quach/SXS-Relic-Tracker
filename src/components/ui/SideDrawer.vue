<script setup>
/**
 * A panel that slides in from the right, or the left (and back out: .drawer in app.css), built on <dialog> so
 * focus, Escape and the backdrop work natively. Use with v-model:open.
 *   size: "md" (default, 440px) or "menu" (most of a phone's width, as app menus are)
 *   side: "right" (default) or "left": the edge it comes from, next to what opens it
 *   push: it pushes the page (.page-push in app.css) away from its edge by its width as it opens, and the page
 *         follows a drag that closes it (the Settings drawer to the left, the menu to the right)
 * On a touch screen it can be dragged toward its edge to close (useDragDismiss). A mostly vertical move is
 * left to scrolling: touch-action pan-y on the dialog and on its scrolling content.
 */
import { onBeforeUnmount, ref, watch } from 'vue';
import CloseButton from './CloseButton.vue';
import { useDragDismiss } from '../../composables/useDragDismiss.js';
import { useModalDialog } from '../../composables/useModalDialog.js';

const props = defineProps({
  title: { type: String, required: true },
  size: { type: String, default: 'md' },
  side: { type: String, default: 'right' },
  push: { type: Boolean, default: false },
});
// The widths: "menu" most of a phone's width (as app menus are), "md" 440px.
const WIDTHS = { menu: 'min(86vw, 22rem)', md: 'min(100vw, 440px)' };
const open = defineModel('open', { type: Boolean, default: false });
const dialog = ref(null);

useModalDialog(dialog, open);

// Pushing the page aside: data-push on <html> while open moves .page-push by the drawer's width, away from its edge
// (--push-dir: -1 to the left for a drawer from the right, 1 to the right for one from the left; app.css).
const root = document.documentElement;
function pushPage(on) {
  if (!props.push) return;
  if (on) {
    root.style.setProperty('--push-w', WIDTHS[props.size]);
    root.style.setProperty('--push-dir', props.side === 'left' ? '1' : '-1');
  }
  root.toggleAttribute('data-push', on);
}
watch(open, pushPage, { immediate: true });
onBeforeUnmount(() => pushPage(false));
// The page follows a drag (with no transition while dragging), then slides on with the drawer.
function follow(px) {
  if (!props.push) return;
  root.toggleAttribute('data-push-dragging', px != null);
  if (px == null) root.style.removeProperty('--push-drag');
  else root.style.setProperty('--push-drag', `${px}px`);
}

// Drag toward its edge to close (useDragDismiss).
const drag = useDragDismiss(dialog, 'x', () => (open.value = false), props.side === 'left' ? -1 : 1, follow);

// A click on the dialog element itself (not its content) is a click on the backdrop. The click that ends a drag
// isn't one (with the pointer captured, it lands on the dialog itself), nor a tap on what it started on.
function onClick(e) {
  if (drag.dragged()) {
    e.stopPropagation();
    return e.preventDefault();
  }
  if (e.target === dialog.value) open.value = false;
}
</script>

<template>
  <dialog
    ref="dialog"
    class="drawer m-0 h-dvh max-h-none w-full touch-pan-y border-line bg-surface p-0 text-ink shadow-card"
    :class="side === 'left' ? 'drawer-left mr-auto border-r' : 'ml-auto border-l'"
    :style="{ maxWidth: WIDTHS[size] }"
    :aria-label="title"
    @close="open = false"
    @click.capture="onClick"
    @pointerdown="drag.down"
    @pointermove="drag.move"
    @pointerup="drag.up"
    @pointercancel="drag.up"
  >
    <div class="flex h-full flex-col">
      <div class="flex touch-pan-y items-center justify-between border-b border-line px-5 py-4">
        <h2 class="text-2xl">{{ title }}</h2>
        <CloseButton @click="open = false" />
      </div>
      <div class="flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 py-5">
        <slot />
      </div>
    </div>
  </dialog>
</template>
