import { ref } from 'vue';

/**
 * The page's breakpoints and motion settings, shared by everything that reacts to them. Each is one live ref for
 * the whole page. The px values match Tailwind's: sm is 640px, and --breakpoint-dock (dock:) in app.css.
 */

/** Phone layout (Tailwind's `max-sm`): the hamburger menu, the floating Settings button, no toolbar on the page. */
export const PHONE_QUERY = '(max-width: 639.98px)';
/** Wide enough for the 9-column relic series table (Table view). Under this, the list (List view) always shows. */
export const TABLE_MIN_WIDTH = 900;
/** Wide enough for the quick toolbar to dock beside the page column, on the left. */
export const DOCK_MIN_WIDTH = 1360;

/** A ref that follows a media query. */
function mediaRef(query) {
  const mq = typeof matchMedia === 'function' ? matchMedia(query) : null;
  const r = ref(!!mq?.matches);
  mq?.addEventListener('change', () => (r.value = mq.matches));
  return r;
}

export const mobile = mediaRef(PHONE_QUERY);
export const wide = mediaRef(`(min-width: ${TABLE_MIN_WIDTH}px)`);
export const docked = mediaRef(`(min-width: ${DOCK_MIN_WIDTH}px)`);
/**
 * Whether touch is the main input (a phone or tablet): the One tap option and the Settings button are offered.
 * A computer with a mouse doesn't count, even with a touch screen too: it has hover and clicks. Follows a 2-in-1
 * switching to tablet mode.
 */
export const hasTouch = mediaRef('(pointer: coarse)');

/** Whether the visitor prefers reduced motion (checked when a motion starts). */
export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The easing of panels and slides: quick to start, gentle to stop. */
export const EASE_OUT = 'cubic-bezier(0.2, 0, 0, 1)';
