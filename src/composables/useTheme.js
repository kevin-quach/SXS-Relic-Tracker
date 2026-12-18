/**
 * Light / dark theme. The choice is saved in localStorage; with no choice, the system setting wins.
 * index.html applies the saved choice before the page paints, so there is no flash.
 */
import { ref } from 'vue';
import { storageKey } from '../core/storage/keys.js';

const KEY = storageKey('theme'); // relic-theme, also read by index.html
const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches;
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const theme = ref(read() === 'dark' || (read() !== 'light' && systemDark()) ? 'dark' : 'light');

export function useTheme() {
  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme.value;
    try {
      localStorage.setItem(KEY, theme.value);
    } catch {
      /* saving the choice is optional */
    }
  }
  return { theme, toggle };
}
