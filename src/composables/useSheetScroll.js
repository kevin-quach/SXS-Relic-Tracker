import { nextTick, watch } from 'vue';

/**
 * Keeps the box shown in the relic sheet (tip.sheet) in view: when a box opens in the sheet, whatever scrolls it is
 * scrolled so the box sits just above the sheet. `onOpen` runs first, after the sheet has drawn (to measure it).
 *
 * What scrolls the box is its nearest scrolling ancestor (in a modal, e.g. stat details, the modal's content), else
 * the page; never the page from inside a modal, as it's locked behind the modal and must stay where it was.
 * A modal's content can run out of room to lift a box near its end: it gets extra space at the bottom while the
 * sheet is open. Switching boxes only ever adds to that, so the content doesn't drop and slide back up; when the
 * sheet closes the content slides back down with it, smoothly, and the space goes once that's done (removing it at
 * once would make the content snap).
 */
const SHEET_GAP = 12; // px between the sheet and the box
const SCROLL_END_MS = 600; // how long a smooth scroll can take, in case there's no scrollend event

function scrollerOf(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
    if (p.tagName === 'DIALOG') return null;
  }
  return window;
}

export function useSheetScroll(tip, card, onOpen) {
  let padded = null; // the scroller given extra space at the bottom
  let extra = 0; // how much (px)

  function unpad() {
    const s = padded;
    if (!s) return;
    padded = null;
    const done = () => !padded && (s.style.paddingBottom = '');
    const max = s.scrollHeight - extra - s.clientHeight;
    extra = 0;
    if (s.scrollTop <= max) return done();
    s.scrollTo({ top: max, behavior: 'smooth' });
    s.addEventListener('scrollend', done, { once: true });
    setTimeout(done, SCROLL_END_MS);
  }

  watch(
    () => tip.value?.sheet && tip.value.key,
    async (key) => {
      if (!key) return unpad();
      await nextTick();
      onOpen?.();
      const t = tip.value;
      const top = window.innerHeight - (card.value?.offsetHeight ?? 0) - SHEET_GAP;
      const need = t.el.getBoundingClientRect().bottom - top;
      if (need <= 0) return;
      const s = scrollerOf(t.el);
      if (s && s !== window) {
        if (padded && padded !== s) unpad();
        const room = s.scrollHeight - s.clientHeight - s.scrollTop;
        if (need > room) {
          if (!padded) extra = 0;
          const base = parseFloat(getComputedStyle(s).paddingBottom) - extra;
          extra += need - room;
          s.style.paddingBottom = `${base + extra}px`;
          padded = s;
        }
      }
      s?.scrollBy({ top: need, behavior: 'smooth' });
    },
  );
}
