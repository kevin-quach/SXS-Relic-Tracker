<script setup>
/**
 * A panel that slides in from the right (and back out: .drawer in app.css), built on <dialog> so focus,
 * Escape and the backdrop work natively. Use with v-model:open.
 *   size: "md" (default, 440px) or "menu" (most of a phone's width, as app menus are)
 * On a touch screen it can be dragged toward the right edge to close: it follows the finger, closes past 30% of its
 * width or on a quick flick, and otherwise slides back. A mostly vertical move is left to scrolling (touch-action:
 * pan-y), so only sideways drags move it. pan-y is set on the scrolling content too: the browser only looks up to the
 * nearest scroll container, so on the dialog alone it wouldn't reach a touch that starts in the content.
 */
import { ref, watch, onMounted } from 'vue';

defineProps({ title: { type: String, required: true }, size: { type: String, default: 'md' } });
const open = defineModel('open', { type: Boolean, default: false });
const dialog = ref(null);

function sync(v) {
  const d = dialog.value;
  if (!d) return;
  if (v && !d.open) d.showModal();
  if (!v && d.open) d.close();
}
watch(open, sync);
onMounted(() => sync(open.value));

// A click on the dialog element itself (not its content) is a click on the backdrop. The click that ends a drag
// isn't one (with the pointer captured, it lands on the dialog itself), nor a tap on what it started on.
let dragEnded = -Infinity; // when the last drag ended (performance.now())
function onClick(e) {
  if (performance.now() - dragEnded < 400) {
    dragEnded = -Infinity;
    e.stopPropagation();
    return e.preventDefault();
  }
  if (e.target === dialog.value) open.value = false;
}

// Drag to close. `drag` is the press in progress: where it started, and whether it became a sideways drag.
const DECIDE = 10; // px moved before deciding between a sideways drag and a scroll
let drag = null;
const setShift = (px) => {
  const d = dialog.value;
  d.style.transition = px == null ? '' : 'none';
  d.style.translate = px == null ? '' : `${px}px 0`;
};
function onDown(e) {
  if (e.pointerType === 'mouse' || !e.isPrimary) return;
  drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, sideways: false, id: e.pointerId };
}
function onMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (!drag.sideways) {
    if (Math.abs(dy) > DECIDE && Math.abs(dy) >= Math.abs(dx)) return (drag = null); // a scroll
    if (dx < DECIDE || Math.abs(dx) < Math.abs(dy)) return;
    drag.sideways = true;
    dialog.value.setPointerCapture?.(e.pointerId);
  }
  drag.dx = Math.max(0, dx);
  setShift(drag.dx);
}
function onUp(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { sideways, dx, t } = drag;
  drag = null;
  if (!sideways) return;
  dragEnded = performance.now(); // the click that follows within 400ms is ignored
  const flick = dx / Math.max(1, e.timeStamp - t) > 0.6; // px per ms
  setShift(null); // slides back, or out from here if closing
  if (flick || dx > dialog.value.offsetWidth * 0.3) open.value = false;
}
</script>

<template>
  <dialog
    ref="dialog"
    class="drawer m-0 ml-auto h-dvh max-h-none w-full touch-pan-y border-l border-line bg-surface p-0 text-ink shadow-card backdrop:backdrop-blur-[2px]"
    :class="size === 'menu' ? 'max-w-[min(86vw,22rem)]' : 'max-w-[440px]'"
    :aria-label="title"
    @close="open = false"
    @click.capture="onClick"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
  >
    <div class="flex h-full flex-col">
      <div class="flex touch-pan-y items-center justify-between border-b border-line px-5 py-4">
        <h2 class="text-2xl">{{ title }}</h2>
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-ctl text-muted hover:bg-raised hover:text-ink"
          aria-label="Close"
          @click="open = false"
        >
          <FaIcon icon="xmark" class="text-lg" />
        </button>
      </div>
      <div class="flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 py-5">
        <slot />
      </div>
    </div>
  </dialog>
</template>
