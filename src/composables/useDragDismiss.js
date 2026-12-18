/**
 * Drag a panel to close it, on a touch screen: SideDrawer (toward the right, axis "x") and the relic sheet
 * (down, axis "y"). The panel follows the finger and closes past 30% of its size or on a quick flick; otherwise
 * it slides back. A move mostly along the other axis is left alone (a scroll), so set touch-action to allow only
 * that axis (pan-y for "x"); the browser only looks up to the nearest scroll container, so set it there too.
 * With the pointer captured, the click that ends a drag lands on the panel itself: dragged() says to ignore it.
 *
 *   const drag = useDragDismiss(panelRef, 'x', () => (open.value = false));
 *   <el @pointerdown="drag.down" @pointermove="drag.move" @pointerup="drag.up" @pointercancel="drag.up">
 */
const DECIDE = 10; // px moved before deciding between a drag and a scroll
const FLICK = 0.6; // px per ms
const SHARE = 0.3; // of the panel's size

export function useDragDismiss(panel, axis, close) {
  let press = null; // where it started, and whether it became a drag
  let ended = -Infinity; // when the last drag ended (performance.now())
  const along = (e) => (axis === 'x' ? e.clientX : e.clientY);
  const across = (e) => (axis === 'x' ? e.clientY : e.clientX);
  const shift = (px) => {
    const el = panel.value;
    if (!el) return;
    el.style.transition = px == null ? '' : 'none';
    el.style.translate = px == null ? '' : axis === 'x' ? `${px}px 0` : `0 ${px}px`;
  };

  function down(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    press = { a: along(e), b: across(e), t: e.timeStamp, d: 0, dragging: false, id: e.pointerId };
  }
  function move(e) {
    if (!press || e.pointerId !== press.id) return;
    const d = along(e) - press.a;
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
    const size = axis === 'x' ? panel.value?.offsetWidth : panel.value?.offsetHeight;
    shift(null); // slides back, or out from here if closing
    if (d / Math.max(1, e.timeStamp - t) > FLICK || d > (size ?? 0) * SHARE) close();
  }
  /** True (once) for the click that ends a drag, within 400ms. */
  function dragged() {
    if (performance.now() - ended >= 400) return false;
    ended = -Infinity;
    return true;
  }
  return { down, move, up, dragged };
}
