import { ref } from 'vue';

/** How long a toast stays before it closes itself, in ms. */
export const TOAST_MS = 4000;

/** @typedef {{ id: number, title: string, detail?: string }} Toast */

/** Toasts on screen, newest last. Shared by every caller and ToastHost. */
const toasts = ref(/** @type {Toast[]} */ ([]));
let nextId = 1;

function dismiss(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

/**
 * Show a short notification, e.g. toast({ title: 'Import Complete' }).
 * @param {{ title: string, detail?: string }} msg
 */
function toast({ title, detail }) {
  const id = nextId++;
  toasts.value = [...toasts.value, { id, title, detail }];
  setTimeout(() => dismiss(id), TOAST_MS);
  return id;
}

export function useToast() {
  return { toasts, toast, dismiss };
}
