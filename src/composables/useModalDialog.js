import { onMounted, watch } from 'vue';

/**
 * Keeps a modal <dialog> open while `open` is true (showModal / close), for CenterModal and SideDrawer. The dialog
 * gives them focus trapping, Escape and the backdrop; its close event should set `open` back to false.
 */
export function useModalDialog(dialog, open) {
  function sync(v) {
    const d = dialog.value;
    if (!d) return;
    if (v && !d.open) d.showModal();
    if (!v && d.open) d.close();
  }
  watch(open, sync);
  onMounted(() => sync(open.value));
}
