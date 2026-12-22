import { computed, ref } from 'vue';
import { sidebarCollapsed } from './useSidebar.js';

/**
 * The page's breakpoints and motion settings, shared by everything that reacts to them. Each is one live ref for
 * the whole page. The px values match Tailwind's: sm is 640px, lg 1024px.
 */

/** Phone layout (Tailwind's `max-sm`): the hamburger menu, the floating Settings button, no toolbar on the page. */
export const PHONE_QUERY = '(max-width: 639.98px)';
/**
 * From here: Table view, the base totals card lined up with the tables, and the stat details' side panel. Below it,
 * List view only.
 */
export const TABLE_MIN_WIDTH = 900;
/**
 * The narrowest a stat column gets, in the relic series tables and the base totals card lined up with them: the
 * longest word of a stat name ("Efficiency", 56px) plus the totals cells' padding (2 × 8) and 2px to spare. With
 * more stats than fit, the columns keep this width and the row is dragged sideways instead (tableFits).
 */
export const STAT_COL_MIN_PX = 74;
/** The most stat columns shown at once, even on a wide screen: past this they're dragged sideways (all 9 special stats). */
export const MAX_STAT_COLS = 9;
// What's around the stat columns, in px: the row-name column (w-32), the page's side padding (2 × 16) and the region
// card's padding and borders (2 × 13). The page column is at most WRAP_MAX wide (`wrap` in app.css).
const TABLE_LABEL_PX = 128;
const TABLE_CHROME_PX = 58;
const WRAP_MAX = 1240;
/**
 * From here (Tailwind's `lg`) the sidebar (AppSidebar) is always there at the left, SIDEBAR_PX wide (--sidebar-w in
 * app.css); below it, it's the menu drawer under the header's hamburger.
 */
export const SIDEBAR_MIN_WIDTH = 1024;
export const SIDEBAR_PX = 256;
/** The sidebar folded to a rail of icons (sidebarCollapsed; --sidebar-w under data-sidebar-rail in app.css). */
export const SIDEBAR_RAIL_PX = 72;

/** A ref that follows a media query. */
function mediaRef(query) {
  const mq = typeof matchMedia === 'function' ? matchMedia(query) : null;
  const r = ref(!!mq?.matches);
  mq?.addEventListener('change', () => (r.value = mq.matches));
  return r;
}

export const mobile = mediaRef(PHONE_QUERY);
export const wide = mediaRef(`(min-width: ${TABLE_MIN_WIDTH}px)`);
export const sidebar = mediaRef(`(min-width: ${SIDEBAR_MIN_WIDTH}px)`);

/** The page's width (without the scrollbar), following resizes. */
export const pageWidth = ref(typeof document === 'undefined' ? 0 : document.documentElement.clientWidth);
if (typeof window !== 'undefined')
  window.addEventListener('resize', () => (pageWidth.value = document.documentElement.clientWidth), { passive: true });

/**
 * Whether this many stat columns all show at once: at most MAX_STAT_COLS, each at least STAT_COL_MIN_PX wide. If not,
 * the base totals card's row and the tables are dragged sideways. Reactive: call it inside a computed.
 */
export const tableFits = (columns) => columns <= MAX_STAT_COLS && statsRoom() >= columns * STAT_COL_MIN_PX;
/** The page width left for the stat columns, beside the row names (and the sidebar, where it shows). */
const statsRoom = () =>
  Math.min(pageWidth.value - (pageWidth.value >= SIDEBAR_MIN_WIDTH ? (sidebarCollapsed.value ? SIDEBAR_RAIL_PX : SIDEBAR_PX) : 0), WRAP_MAX) -
  TABLE_CHROME_PX -
  TABLE_LABEL_PX;
/** How much of the next stat column peeks in at the right when they're dragged sideways, to show there's more. */
const PEEK_COLS = 0.5;
/**
 * A stat column's width when they're dragged sideways, given the room the row has for them (measured): as many as fit
 * at STAT_COL_MIN_PX (MAX_STAT_COLS at most) share it with half of the next one (PEEK_COLS), e.g. 8½ columns.
 */
export const statColPx = (room) => {
  const shown = Math.max(1, Math.min(MAX_STAT_COLS, Math.floor(room / STAT_COL_MIN_PX - PEEK_COLS)));
  return Math.max(STAT_COL_MIN_PX, Math.floor(room / (shown + PEEK_COLS)));
};
/**
 * Whether touch is the main input (a phone or tablet): the One tap option and the Settings button are offered.
 * A computer with a mouse doesn't count, even with a touch screen too: it has hover and clicks. Follows a 2-in-1
 * switching to tablet mode.
 */
export const hasTouch = mediaRef('(pointer: coarse)');
/**
 * Whether the Settings drawer stands in for the page's floating controls: below lg, where the header's hamburger
 * replaces the sidebar, and on touch screens. There the floating Settings button opens it (not the quick toolbar),
 * and How to use opens it at its How to use section (not a hover card).
 */
export const settingsDrawer = computed(() => !sidebar.value || hasTouch.value);

/** Whether the visitor prefers reduced motion (checked when a motion starts). */
export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The easing of panels and slides: quick to start, gentle to stop. */
export const EASE_OUT = 'cubic-bezier(0.2, 0, 0, 1)';
