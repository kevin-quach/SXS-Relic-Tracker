import { ref } from 'vue';

/** Wide enough for the 9-column relic series table (Table view). Under this, the cards always show. */
export const TABLE_MIN_WIDTH = 900;

const mq = typeof matchMedia === 'function' ? matchMedia(`(min-width: ${TABLE_MIN_WIDTH}px)`) : null;
const wide = ref(!!mq?.matches);
mq?.addEventListener('change', () => (wide.value = mq.matches));

export function useWide() {
  return { wide };
}
