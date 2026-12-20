import { nextTick, ref, watch } from 'vue';

/**
 * Where the relic popover card goes next to its box (tip.rect): above the box if it fits, otherwise below; kept
 * inside the window. It keeps clear of the stat totals card above the box (which shows the total the box counts
 * toward, lit up): if there's no room above under that card, it goes below; only if it fits neither way does it
 * cover the totals rather than the box. The arrow points at the box's centre, clear of the card's corners. Not for the sheet or the
 * bottom-right corner (tip.sheet, tip.corner), which have places of their own.
 *
 *   const { pos } = usePopoverPlacement(tip, cardRef);
 *   pos: { left, top, side: 'above' | 'below', arrow: the arrow's centre, from the card's left }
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
  const pos = ref({ left: 0, top: 0, side: 'above', arrow: 0 });

  async function place() {
    const t = tip.value;
    if (t?.sheet || t?.corner) return;
    await nextTick();
    const el = card.value;
    if (!t || !el) return;
    const { width, height } = el.getBoundingClientRect();
    const r = t.rect;
    const centre = r.left + r.width / 2;
    const left = clamp(centre - width / 2, EDGE, window.innerWidth - width - EDGE);
    const above = r.top - height - GAP;
    const fitsBelow = r.bottom + GAP + height <= window.innerHeight - EDGE;
    const below = above < ceiling(t.el, r) && (fitsBelow || above < EDGE);
    pos.value = {
      side: below ? 'below' : 'above',
      left,
      top: below ? Math.min(r.bottom + GAP, window.innerHeight - height - EDGE) : above,
      arrow: clamp(centre - left, ARROW_INSET, width - ARROW_INSET),
    };
  }
  watch(tip, place);

  return { pos };
}
