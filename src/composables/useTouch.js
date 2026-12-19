import { ref } from 'vue';

/** Touch presses on relic boxes (RelicTick.vue). What a press does is decided by its pointerType. */

/** In one-tap mode, hold a box this long (ms) on a touch screen to open its sheet. */
export const LONG_PRESS_MS = 500;
/** A finger moving further than this (px) during a press is scrolling, not a long press. */
export const MOVE_TOLERANCE = 10;

/** True for a finger or pen (pointerType "touch" or "pen"). */
export const isTouch = (type) => type === 'touch' || type === 'pen';

/**
 * Whether touch is the main input (a phone or tablet), so the One-tap option is offered. A computer with a mouse
 * doesn't count, even with a touch screen too: it has hover and clicks. Follows a 2-in-1 switching to tablet mode.
 */
const mq = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : null;
export const hasTouch = ref(!!mq?.matches);
mq?.addEventListener('change', () => (hasTouch.value = mq.matches));
