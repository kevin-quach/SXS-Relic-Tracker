/** Touch presses on relic boxes (RelicTick.vue). What a press does is decided by its pointerType. */

/** True for a finger or pen (pointerType "touch" or "pen"). */
export const isTouch = (type) => type === 'touch' || type === 'pen';
