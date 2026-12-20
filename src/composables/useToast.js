import { ref } from "vue";

/** How long a toast stays before it closes itself, in ms. */
export const TOAST_MS = 4000;
/** How long one with an action (Undo) stays: long enough to read it and reach the button. */
export const ACTION_TOAST_MS = 8000;

/** @typedef {{ id: number, title: string, detail?: string, action?: { label: string, run: () => void } }} Toast */

/** Toasts on screen, newest last. Shared by every caller and ToastHost. */
const toasts = ref(/** @type {Toast[]} */ ([]));
let nextId = 1;

function dismiss(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

/**
 * Show a short notification, e.g. toast({ title: 'Import Complete' }), optionally with one action button, e.g.
 * { label: 'Undo', run }: pressing it runs it and closes the toast.
 * @param {{ title: string, detail?: string, action?: { label: string, run: () => void } }} msg
 */
function toast({ title, detail, action }) {
  const id = nextId++;
  toasts.value = [...toasts.value, { id, title, detail, action }];
  setTimeout(() => dismiss(id), action ? ACTION_TOAST_MS : TOAST_MS);
  return id;
}

export function useToast() {
  return { toasts, toast, dismiss };
}
