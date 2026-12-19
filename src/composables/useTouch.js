/** Touch presses: on relic boxes (RelicTick.vue), and the drags in useDragDismiss and useDragScroll. */

/** In one-tap mode, hold a box this long (ms) on a touch screen to open its sheet. */
export const LONG_PRESS_MS = 500;
/** How far (px) a press moves before it's a drag or a scroll, not a tap (or a long press). */
export const MOVE_TOLERANCE = 10;

/** True for a finger or pen (pointerType "touch" or "pen"). */
export const isTouch = (type) => type === 'touch' || type === 'pen';
