import { ref } from "vue";

/** How long a toast stays before it closes itself, in ms. */
export const TOAST_MS = 4000;
/** How long one with an action (Undo) stays: long enough to read it and reach the button (WCAG 2.2.1 asks for time). */
export const ACTION_TOAST_MS = 10000;

/** @typedef {{ id: number, title: string, detail?: string, action?: { label: string, run: () => void } }} Toast */

/** Toasts on screen, newest last. Shared by every caller and ToastHost. */
const toasts = ref(/** @type {Toast[]} */ ([]));
let nextId = 1;
/** Each toast's timer: what's left of its time while paused, or when it ends while running. */
const timers = new Map(); // id → { left, ends, handle }

function dismiss(id) {
  clearTimeout(timers.get(id)?.handle);
  timers.delete(id);
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

function run(id, ms) {
  timers.set(id, { left: ms, ends: Date.now() + ms, handle: setTimeout(() => dismiss(id), ms) });
}

/**
 * Holds a toast open while it's hovered or has focus (ToastHost), so there's time to read it and reach its button;
 * resume() lets it run out the time it had left.
 */
function pause(id) {
  const t = timers.get(id);
  if (!t?.handle) return;
  clearTimeout(t.handle);
  timers.set(id, { left: Math.max(0, t.ends - Date.now()), handle: 0 });
}
function resume(id) {
  const t = timers.get(id);
  if (t && !t.handle) run(id, t.left);
}

/**
 * Show a short notification, e.g. toast({ title: 'Import Complete' }), optionally with one action button, e.g.
 * { label: 'Undo', run }: pressing it runs it and closes the toast.
 * @param {{ title: string, detail?: string, action?: { label: string, run: () => void } }} msg
 */
function toast({ title, detail, action }) {
  const id = nextId++;
  toasts.value = [...toasts.value, { id, title, detail, action }];
  run(id, action ? ACTION_TOAST_MS : TOAST_MS);
  return id;
}

export function useToast() {
  return { toasts, toast, dismiss, pause, resume };
}
