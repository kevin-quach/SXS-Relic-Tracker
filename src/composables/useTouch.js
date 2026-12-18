/** Touch presses on relic boxes (RelicTick.vue). What a press does is decided by its pointerType. */

/** Hold a box this long (ms) on a touch screen to open its details. */
export const LONG_PRESS_MS = 500;
/** A finger moving further than this (px) during a press is scrolling, not a long press. */
export const MOVE_TOLERANCE = 10;

/** True for a finger or pen (pointerType "touch" or "pen"). */
export const isTouch = (type) => type === 'touch' || type === 'pen';
