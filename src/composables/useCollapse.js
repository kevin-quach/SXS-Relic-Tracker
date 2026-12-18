/**
 * Slide open / slide shut for a <Transition> around content whose height isn't known ahead (a region card's relic
 * series): it animates the height from 0 to the content's height, or back, then lets it size itself again. Skipped
 * when the visitor prefers reduced motion.
 *
 *   <Transition :css="false" @enter="collapse.enter" @leave="collapse.leave"><div v-if="open">…</div></Transition>
 */
const DURATION = 280; // ms
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

const still = () => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function slide(el, from, to, done) {
  if (still() || !el.animate) return done();
  el.style.overflow = 'hidden'; // only while sliding: it would stop the sticky table headers inside from sticking
  const a = el.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: DURATION, easing: EASING });
  a.onfinish = a.oncancel = () => {
    el.style.overflow = '';
    done();
  };
}

export const collapse = {
  enter: (el, done) => slide(el, 0, el.offsetHeight, done),
  leave: (el, done) => slide(el, el.offsetHeight, 0, done),
};
