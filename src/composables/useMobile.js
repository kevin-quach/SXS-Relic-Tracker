import { ref } from 'vue';

/** Phone layout: the hamburger menu, the slim bottom bar, and no toolbar on the page (Tailwind's `max-sm`). */
const mq = typeof matchMedia === 'function' ? matchMedia('(max-width: 639.98px)') : null;
const mobile = ref(!!mq?.matches);
mq?.addEventListener('change', () => (mobile.value = mq.matches));

export function useMobile() {
  return { mobile };
}
