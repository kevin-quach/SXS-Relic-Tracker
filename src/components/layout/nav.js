/**
 * The sidebar's look, shared by its parts (PageLinks, SidebarTools, RegionNav) so every row matches: the sidebar at
 * the left from lg (AppSidebar), and the menu drawer below it (MobileMenu).
 */

/** A row: a page link, a menu or action, a region. 40px tall, 48px where touch is the main input. */
export const navItem =
  'group relative flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-ctl px-2 text-left text-[14.5px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-12';

/** A row that's current (the page you're on, the region in view) or open (a menu). */
export const navCurrent = 'bg-raised !text-ink';

/** A section's label ("Pages", "Tracker", "Regions"). */
export const navLabel = 'eyebrow mb-1 px-2';

/** A row in the sidebar folded to a rail: just its icon, centred (its name in a HoverLabel, and for screen readers). */
export const navRail = 'justify-center !px-0';

/** The width of a row's icon, so labels line up. */
export const navIcon = 'w-4 shrink-0 text-center text-[13px]';
