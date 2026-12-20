import { onBeforeUnmount, onMounted, ref } from 'vue';

/**
 * How much of the site footer is on screen, in px (0 while it's below the fold), so things fixed to the bottom of
 * the screen can sit on top of it instead of covering it (the quick toolbar and its tab over the theme switch).
 */
export function useFooterLift() {
  const lift = ref(0);
  const measure = () => {
    const top = document.querySelector('footer')?.getBoundingClientRect().top;
    lift.value = top === undefined ? 0 : Math.max(0, Math.round(window.innerHeight - top));
  };
  onMounted(() => {
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
  });
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', measure);
    window.removeEventListener('resize', measure);
  });
  return lift;
}
