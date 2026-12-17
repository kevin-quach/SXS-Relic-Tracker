/** Whether an element is on screen. Starts as true so nothing flashes before the first check. */
import { onBeforeUnmount, ref, watch } from 'vue';

export function useInView(target) {
  const inView = ref(true);
  let observer;
  watch(
    target,
    (el) => {
      observer?.disconnect();
      if (!el || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(([entry]) => (inView.value = entry.isIntersecting));
      observer.observe(el);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => observer?.disconnect());
  return inView;
}
