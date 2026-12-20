/**
 * The browser's right-click menu is turned off on the page, so the app feels like one: right-click is for stepping a
 * relic's stars back (RelicTick handles its own). It stays where it does something people need: in text fields (the
 * export / import code: copy and paste), on links (open in a new tab) and on selected text (copy).
 */
const KEEP = 'input, textarea, select, a[href], [contenteditable=""], [contenteditable="true"]';

export function blockContextMenu() {
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest?.(KEEP)) return;
    if (String(window.getSelection?.() ?? '').trim()) return;
    e.preventDefault();
  });
}
