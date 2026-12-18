import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

/** How far (px) a press must move sideways before it's a drag rather than a tap. */
export const DRAG_THRESHOLD = 8;
/** How far a fling carries on, in px per (px/ms) of release speed. */
const FLING = 180;
const SETTLE_MS = 320;

/**
 * Drag an overflow-x: hidden row sideways with a finger or mouse, by moving its scrollLeft.
 * - A press is a tap until it moves DRAG_THRESHOLD px sideways; if it moves up or down first, it's left to
 *   the page (the row has touch-action: pan-y), and the tap's click goes through as usual.
 * - After a drag, the click that follows is swallowed, so letting go over a button doesn't press it.
 * - On release it carries on with the fling and settles on the nearest child's start.
 * Only active while `query` matches (e.g. narrow screens), so wider layouts keep their own behaviour.
 * Returns { handlers } to bind on the row, and { atStart, atEnd } to show fades at the edges that still have more to see.
 */
export function useDragScroll(el, query = '(max-width: 639.98px)') {
  const atStart = ref(true);
  const atEnd = ref(true);
  const mq = typeof matchMedia === 'function' ? matchMedia(query) : null;
  const active = ref(!!mq?.matches);
  let press = null; // { id, x, y, left, dragging, samples: [{x, t}] }
  let swallowClick = false;
  let anim = 0;

  const max = () => Math.max(0, el.value.scrollWidth - el.value.clientWidth);
  function edges() {
    const n = el.value;
    if (!n || !active.value) return void (atStart.value = atEnd.value = true);
    atStart.value = n.scrollLeft <= 1;
    atEnd.value = n.scrollLeft >= max() - 1;
  }
  function stop() {
    cancelAnimationFrame(anim);
    anim = 0;
  }

  function animateTo(target) {
    stop();
    const n = el.value;
    const from = n.scrollLeft;
    const to = Math.min(max(), Math.max(0, target));
    if (Math.abs(to - from) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      n.scrollLeft = to;
      return edges();
    }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / SETTLE_MS);
      n.scrollLeft = from + (to - from) * (1 - (1 - p) ** 3); // ease-out cubic
      edges();
      anim = p < 1 ? requestAnimationFrame(step) : 0;
    };
    anim = requestAnimationFrame(step);
  }

  /** The child start nearest to `left`, so a stat isn't left cut in half at the left edge. */
  function snap(left) {
    const n = el.value;
    const pad = parseFloat(getComputedStyle(n).paddingLeft) || 0;
    const base = n.getBoundingClientRect().left + pad - n.scrollLeft;
    let best = left;
    let dist = Infinity;
    for (const c of n.children) {
      const start = c.getBoundingClientRect().left - base;
      if (Math.abs(start - left) < dist) [best, dist] = [start, Math.abs(start - left)];
    }
    return left >= max() - 1 ? max() : best;
  }

  function onDown(e) {
    if (!active.value || (e.pointerType === 'mouse' && e.button !== 0)) return;
    stop();
    swallowClick = false;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, left: el.value.scrollLeft, dragging: false, samples: [] };
  }
  function onMove(e) {
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x;
    const dy = e.clientY - press.y;
    if (!press.dragging) {
      if (Math.abs(dy) > DRAG_THRESHOLD && Math.abs(dy) > Math.abs(dx)) return (press = null); // the page's scroll
      if (Math.abs(dx) < DRAG_THRESHOLD) return; // still a tap
      press.dragging = true;
      press.x = e.clientX; // start from here, so the row doesn't jump by the threshold
      el.value.setPointerCapture?.(e.pointerId);
    }
    e.preventDefault();
    el.value.scrollLeft = press.left - (e.clientX - press.x);
    press.samples.push({ x: e.clientX, t: e.timeStamp });
    if (press.samples.length > 5) press.samples.shift();
    edges();
  }
  function onUp(e) {
    if (!press || e.pointerId !== press.id) return;
    const p = press;
    press = null;
    if (!p.dragging) return;
    swallowClick = true;
    setTimeout(() => (swallowClick = false), 0); // only the click this release makes
    const s = p.samples;
    const v = s.length > 1 ? (s.at(-1).x - s[0].x) / Math.max(1, s.at(-1).t - s[0].t) : 0;
    animateTo(snap(el.value.scrollLeft - v * FLING));
  }
  function onClick(e) {
    if (!swallowClick) return;
    e.preventDefault();
    e.stopPropagation();
    swallowClick = false;
  }
  // A trackpad's sideways swipe or shift+wheel still moves it (it's overflow: hidden, so nothing else does).
  function onWheel(e) {
    if (!active.value || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    stop();
    el.value.scrollLeft += e.deltaX;
    edges();
  }
  const onMq = () => {
    active.value = mq.matches;
    edges();
  };
  const onResize = () => edges();

  onMounted(() => {
    mq?.addEventListener('change', onMq);
    addEventListener('resize', onResize);
  });
  onBeforeUnmount(() => {
    stop();
    mq?.removeEventListener('change', onMq);
    removeEventListener('resize', onResize);
  });
  watch(el, edges, { flush: 'post' }); // the row can come and go (hidden totals)

  // Bind with v-on="handlers" on the row. clickCapture swallows the click a drag ends with before buttons see it;
  // scroll catches focus moving to a stat that's off-screen; dragstart stops a ghost-image drag of the bar.
  const handlers = {
    pointerdown: onDown,
    pointermove: onMove,
    pointerup: onUp,
    pointercancel: onUp,
    clickCapture: onClick,
    wheel: onWheel,
    scroll: edges,
    dragstart: (e) => e.preventDefault(),
  };

  return { atStart, atEnd, active, handlers };
}
