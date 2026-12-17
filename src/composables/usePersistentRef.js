/** A ref that is saved in localStorage, for small UI preferences. */
import { ref, watch } from 'vue';

export function usePersistentRef(key, initial) {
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
