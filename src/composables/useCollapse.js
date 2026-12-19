/**
 * Slide open / slide shut for a <Transition> around content whose height isn't known ahead (a region card's relic
 * series): it animates the height from 0 to the content's height, or back, then lets it size itself again. Skipped
 * when the visitor prefers reduced motion.
 *
 *   <Transition :css="false" @enter="collapse.enter" @leave="collapse.leave"><div v-if="open">…</div></Transition>
 */
import { EASE_OUT, reducedMotion } from './media.js';

const DURATION = 280; // ms

function slide(el, from, to, done) {
  if (reducedMotion() || !el.animate) return done();
  el.style.overflow = 'hidden'; // only while sliding: it would stop the sticky table headers inside from sticking
  const a = el.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: DURATION, easing: EASE_OUT });
  a.onfinish = a.oncancel = () => {
    el.style.overflow = '';
    done();
  };
}

export const collapse = {
  enter: (el, done) => slide(el, 0, el.offsetHeight, done),
  leave: (el, done) => slide(el, el.offsetHeight, 0, done),
};
