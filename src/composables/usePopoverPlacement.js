import { nextTick, onBeforeUnmount, ref, watch } from 'vue';

/**
 * Where the relic popover card goes next to its box (tip.rect): above the box if it fits, otherwise below; kept
 * inside the window. It keeps clear of the stat totals card above the box (which shows the total the box counts
 * toward, lit up): if there's no room above under that card, it goes below; only if it fits neither way does it
 * go beside the box (right, else left; no arrow), so it never covers the box; with no room there either, it covers
 * the totals rather than the box. The arrow points at the box's centre, clear of the card's corners. Not for the
 * sheet or the bottom-right corner (tip.sheet, tip.corner), which have places of their own.
 *
 * When the card changes size while it's open (its set section opening or folding: SetMembers), it isn't placed
 * again, which could move it out from under the pointer that just opened the section (and so close it): its top stays
 * put and it grows or shrinks downward, nudged up only as far as the window needs. The arrow goes once it no longer
 * points at the box (`pinned`).
 *
 *   const { pos } = usePopoverPlacement(tip, cardRef);
 *   pos: { left, top, side: 'above' | 'below' | 'beside', arrow: the arrow's centre, from the card's left, pinned }
 */
const GAP = 10; // px between the card and the box
const EDGE = 8; // px kept clear of the window's edges
const ARROW_INSET = 20; // px the arrow keeps from the card's corners

const clamp = (v, lo, hi) => Math.min(Math.max(lo, v), hi);

/** The highest the card should go above a box: under the stat totals card when that's above it (not in a modal). */
function ceiling(box, r) {
  const totals = box.closest('dialog') ? null : document.querySelector('[data-totals]');
  const bottom = totals?.getBoundingClientRect().bottom ?? 0;
  return bottom > 0 && bottom <= r.top ? bottom + EDGE : EDGE;
}

export function usePopoverPlacement(tip, card) {
  const pos = ref({ left: 0, top: 0, side: 'above', arrow: 0, pinned: false });
  let placedHeight = 0; // the card's height when it was last placed

  async function place() {
    const t = tip.value;
    if (t?.sheet || t?.corner) return;
    await nextTick();
    const el = card.value;
    if (!t || !el) return;
    const { width, height } = el.getBoundingClientRect();
    placedHeight = height;
    const r = t.rect;
    const centre = r.left + r.width / 2;
    const left = clamp(centre - width / 2, EDGE, window.innerWidth - width - EDGE);
    const above = r.top - height - GAP;
    const fitsBelow = r.bottom + GAP + height <= window.innerHeight - EDGE;
    const top = ceiling(t.el, r);
    const below = above < top && (fitsBelow || above < EDGE);
    // Fits neither above (under the totals) nor below: beside the box, level with it as far as the window allows.
    if (above < top && !fitsBelow) {
      const right = r.right + GAP;
      const leftOf = r.left - GAP - width;
      const x = right + width <= window.innerWidth - EDGE ? right : leftOf >= EDGE ? leftOf : null;
      if (x !== null) {
        const lo = Math.min(top, window.innerHeight - height - EDGE);
        pos.value = { side: 'beside', left: x, top: clamp(r.top + r.height / 2 - height / 2, lo, window.innerHeight - height - EDGE), arrow: 0, pinned: false };
        return;
      }
    }
    pos.value = {
      side: below ? 'below' : 'above',
      left,
      top: below ? Math.min(r.bottom + GAP, window.innerHeight - height - EDGE) : above,
      arrow: clamp(centre - left, ARROW_INSET, width - ARROW_INSET),
      pinned: false,
    };
  }
  // The card changed size while open: top kept (so what's under the pointer stays there), inside the window.
  function refit() {
    const t = tip.value;
    const el = card.value;
    if (!t || !el || t.sheet || t.corner) return;
    const { height } = el.getBoundingClientRect();
    if (Math.abs(height - placedHeight) < 1) return; // the first report after placing, or no change
    placedHeight = height;
    const p = pos.value;
    const top = Math.max(EDGE, Math.min(p.top, window.innerHeight - height - EDGE));
    // Below the box with its top kept, the arrow still points at it; above or nudged up, it would point elsewhere.
    pos.value = { ...p, top, pinned: p.pinned || p.side !== 'below' || top !== p.top };
  }
  // A new box: placed. The same box moved (the page scrolled): placed again, or once resized, moved along with it.
  watch(tip, (t, old) => {
    if (!t || !old || t.key !== old.key || t.el !== old.el) return place();
    const dx = t.rect.left - old.rect.left;
    const dy = t.rect.top - old.rect.top;
    if (!dx && !dy) return refit();
    if (!pos.value.pinned) return place();
    pos.value = { ...pos.value, left: pos.value.left + dx, top: pos.value.top + dy };
  });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(refit) : null;
  watch(card, (n, o) => {
    if (o) ro?.unobserve(o);
    if (n) ro?.observe(n);
  });
  onBeforeUnmount(() => ro?.disconnect());

  return { pos };
}
