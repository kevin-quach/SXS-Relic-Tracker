/**
 * Drag a panel to close it, on a touch screen: SideDrawer (toward its edge, axis "x": the right, or the left with
 * sign -1) and the relic sheet (down, axis "y"). The panel follows the finger and closes past 30% of its size or on a quick flick; otherwise
 * it slides back. A move mostly along the other axis is left alone (a scroll), so set touch-action to allow only
 * that axis (pan-y for "x"); the browser only looks up to the nearest scroll container, so set it there too.
 * With the pointer captured, the click that ends a drag lands on the panel itself: dragged() says to ignore it.
 *
 * follow(px), if given, is told how far the panel is dragged (null when it's let go), for what moves with it: the
 * page a pushing drawer moved aside.
 *
 *   const drag = useDragDismiss(panelRef, 'x', () => (open.value = false));   // sign -1: toward the left
 *   <el @pointerdown="drag.down" @pointermove="drag.move" @pointerup="drag.up" @pointercancel="drag.up">
 */
import { EASE_OUT } from './media.js';
import { MOVE_TOLERANCE as DECIDE } from './useTouch.js'; // px moved before deciding between a drag and a scroll

const FLICK = 0.6; // px per ms
const SHARE = 0.3; // of the panel's size
const BACK_MS = 200; // sliding back into place after a short drag
const OUT_MS = 500; // longer than the panels' closing transitions, after which the drag's leftover style goes
const CLICK_MS = 400; // how soon after a drag ends its click arrives

export function useDragDismiss(panel, axis, close, sign = 1, follow = null) {
  let press = null; // where it started, and whether it became a drag
  let ended = -Infinity; // when the last drag ended (performance.now())
  const along = (e) => (axis === 'x' ? e.clientX : e.clientY);
  const across = (e) => (axis === 'x' ? e.clientY : e.clientX);
  const shift = (px) => {
    follow?.(px);
    const el = panel.value;
    if (!el) return;
    el.style.transition = px == null ? '' : 'none';
    el.style.translate = px == null ? '' : axis === 'x' ? `${px * sign}px 0` : `0 ${px}px`;
  };

  function down(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    press = { a: along(e), b: across(e), t: e.timeStamp, d: 0, dragging: false, id: e.pointerId };
  }
  function move(e) {
    if (!press || e.pointerId !== press.id) return;
    const d = (along(e) - press.a) * sign;
    const other = Math.abs(across(e) - press.b);
    if (!press.dragging) {
      if (other > DECIDE && other >= Math.abs(d)) return (press = null); // a scroll
      if (d < DECIDE || Math.abs(d) < other) return;
      press.dragging = true;
      panel.value?.setPointerCapture?.(e.pointerId);
    }
    press.d = Math.max(0, d);
    shift(press.d);
  }
  function up(e) {
    if (!press || e.pointerId !== press.id) return;
    const { dragging, d, t } = press;
    press = null;
    if (!dragging) return;
    ended = performance.now();
    follow?.(null);
    const el = panel.value;
    const size = axis === 'x' ? el?.offsetWidth : el?.offsetHeight;
    if (!(d / Math.max(1, e.timeStamp - t) > FLICK || d > (size ?? 0) * SHARE)) {
      // Slide back into place (the sheet has no transition of its own while open, so it would snap back).
      if (!el) return;
      el.style.transition = `translate ${BACK_MS}ms ${EASE_OUT}`;
      el.style.translate = '';
      setTimeout(() => !press && (el.style.transition = ''), BACK_MS + 50);
      return;
    }
    // Closing: slide out from where the finger let go, with the panel's own closing transition (the drawer's CSS,
    // the sheet's Vue leave transition). Snapping back first and then sliding out would make it jump. The panel
    // stays where it was let go until the next frame, when that transition is in place (Vue adds the leave
    // transition just after close()), then moves off screen; the leftover style is cleared once it's gone.
    if (el) el.style.transition = ''; // back to its own transitions first: the drawer's keep it shown while it slides
    close();
    if (!el) return;
    requestAnimationFrame(() => {
      el.style.translate = axis === 'x' ? `${100 * sign}% 0` : '0 100%';
      setTimeout(() => !press && (el.style.translate = ''), OUT_MS);
    });
  }
  /** True (once) for the click that ends a drag. */
  function dragged() {
    if (performance.now() - ended >= CLICK_MS) return false;
    ended = -Infinity;
    return true;
  }
  return { down, move, up, dragged };
}
