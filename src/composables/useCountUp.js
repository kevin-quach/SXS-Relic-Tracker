import { onBeforeUnmount, ref, watch } from 'vue';
import { reducedMotion } from './media.js';
import { percent } from '../core/format.js';

/**
 * A percentage that counts to its new value when it changes, instead of jumping (e.g. a stat total going up when a
 * relic is collected). `shown` is the number on its way, `text()` the same as text (one decimal while counting, as
 * the exact figure would flicker, then the exact one), and `trend` 'up' or 'down' while it counts and for a moment
 * after (to colour it), else null. With reduced motion it jumps, but still shows the trend. When `key` changes (e.g.
 * the stat details now show another stat) it jumps to the new value without counting.
 *
 *   const total = useCountUp(() => t.value.obtained);   // total.text(), total.trend.value
 */
const COUNT_MS = 600; // how long the count takes
const HOLD_MS = 700; // how long the colour stays after it lands

export function useCountUp(source, key = () => null) {
  const shown = ref(source());
  const trend = ref(null);
  const counting = ref(false);
  let frame = 0;
  let timer = 0;

  watch([source, key], ([to, k], [from, was]) => {
    if (to === from && k === was) return;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (k !== was) {
      shown.value = to;
      counting.value = false;
      trend.value = null;
      return;
    }
    trend.value = to > from ? 'up' : 'down';
    const start = shown.value; // from wherever a count in progress had got to
    const settle = () => (timer = setTimeout(() => (trend.value = null), HOLD_MS));
    if (reducedMotion()) {
      shown.value = to;
      return settle();
    }
    counting.value = true;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / COUNT_MS);
      shown.value = start + (to - start) * (1 - (1 - p) ** 3); // ease-out cubic
      if (p < 1) frame = requestAnimationFrame(step);
      else {
        counting.value = false;
        settle();
      }
    };
    frame = requestAnimationFrame(step);
  });
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  });

  const text = () =>
    counting.value
      ? `${shown.value.toLocaleString('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
      : percent(shown.value);

  return { shown, trend, counting, text };
}
