import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useScrollDirection } from './useScrollDirection.js';

/**
 * The site header's "reveal on scroll up" (as in Gmail or on Medium): it sticks to the top, slides away while you
 * scroll down, and slides back as soon as you scroll up (useScrollDirection), so the pages and theme are always one
 * small scroll away without a second bar taking room from the sticky stat totals card. Near the top of the page it
 * always shows; reveal() shows it now (e.g. when keyboard focus moves into it).
 * How much of it shows is published as --header-offset on <html> (its height, or 0), for the sticky things below
 * it (the totals card, the table headers) to sit under it.
 *
 *   const { hidden, reveal } = useHeadroom(headerRef);
 */
export function useHeadroom(header) {
  const { down, y } = useScrollDirection();
  const height = ref(0);
  const forced = ref(false); // shown by reveal() until the next scroll down
  const hidden = computed(() => !forced.value && down.value && y.value > height.value);
  watch(y, () => down.value && (forced.value = false));

  const publish = () => {
    height.value = header.value?.offsetHeight ?? 0;
    document.documentElement.style.setProperty('--header-offset', `${hidden.value ? 0 : height.value}px`);
  };
  watch(hidden, publish);

  const sizer = typeof ResizeObserver === 'function' ? new ResizeObserver(publish) : null;
  onMounted(() => {
    if (header.value) sizer?.observe(header.value);
    publish();
  });
  onBeforeUnmount(() => sizer?.disconnect());

  return { hidden, reveal: () => (forced.value = true) };
}
