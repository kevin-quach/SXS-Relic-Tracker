import { onBeforeUnmount, ref, watch } from 'vue';

/** An element's inner width (clientWidth) in px, kept up to date as it resizes; 0 until it's mounted. */
export function useWidth(el) {
  const width = ref(0);
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => (width.value = el.value?.clientWidth ?? 0)) : null;
  watch(el, (n, o) => {
    if (o) ro?.unobserve(o);
    if (n) { ro?.observe(n); width.value = n.clientWidth; }
  }, { immediate: true });
  onBeforeUnmount(() => ro?.disconnect());
  return width;
}
