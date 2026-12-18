/** A ref that is saved in localStorage, for small UI preferences. `name` gets the site's prefix: "icon-size" is saved as relic-icon-size. */
import { ref, watch } from 'vue';
import { storageKey } from '../core/storage/keys.js';

export function usePersistentRef(name, initial) {
  const key = storageKey(name);
  let start = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) start = JSON.parse(raw);
  } catch {
    /* fall back to the initial value */
  }
  const r = ref(start);
  watch(r, (v) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* saving the preference is optional */
    }
  });
  return r;
}
