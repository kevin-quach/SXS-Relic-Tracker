<script setup>
/**
 * The dashboard's sidebar, fixed at the left from lg (1024px; --sidebar-w wide), in place of the site header. It's for
 * site-wide navigation only (a page's own controls stay in the page: the tracker's toolbar, and the quick toolbar
 * once that has scrolled away). Two levels: the pages, and under the tracker's link, while you're on it, its regions
 * to jump to (RegionNav in PageLinks' `sub` slot); the list scrolls when it doesn't fit. The logo at the top, the theme
 * switch and the collapse button at its foot. Below lg the header's hamburger opens the same in a drawer (MobileMenu).
 *
 * Collapsed (the button at its foot; remembered per browser, useSidebar.js) it's a rail of icons, each named in a label
 * beside it on hover or focus, so the page gets the room: the logo's mark, the pages and the theme switch. The regions
 * need their names, so they're left out; the page's banners are still there to scroll to.
 */
import { computed } from 'vue';
import SiteLogo from './SiteLogo.vue';
import PageLinks from './PageLinks.vue';
import RegionNav from './RegionNav.vue';
import ThemeToggle from './ThemeToggle.vue';
import HoverLabel from '../ui/HoverLabel.vue';
import { sidebarCollapsed as rail } from '../../composables/useSidebar.js';
import { navIcon, navItem, navRail } from './nav.js';

const toggleLabel = computed(() => (rail.value ? 'Expand sidebar' : 'Collapse sidebar'));
</script>

<template>
  <aside
    id="sidebar"
    class="fixed inset-y-0 left-0 z-30 flex w-(--sidebar-w) flex-col border-r border-line bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none max-lg:hidden"
    aria-label="Sidebar"
    data-sidebar
    :data-rail="rail || undefined"
  >
    <div class="flex h-16 shrink-0 items-center border-b border-line" :class="rail ? 'justify-center' : 'px-5'">
      <SiteLogo :compact="rail" />
    </div>
    <!-- Expanded, the list scrolls when it doesn't fit; the rail's few icons always fit, and a scroller would clip
         the labels beside them. -->
    <div class="min-h-0 flex-1 px-3 py-4" :class="!rail && 'scrollbar-none overflow-y-auto overscroll-contain'">
      <PageLinks :rail="rail">
        <template #sub><RegionNav /></template>
      </PageLinks>
    </div>
    <div class="shrink-0 space-y-1 border-t border-line px-3 py-3">
      <div class="flex items-center justify-between" :class="rail ? 'justify-center pb-1' : 'px-2 pb-1'">
        <span v-if="!rail" class="text-sm font-semibold text-muted">Dark theme</span>
        <ThemeToggle />
      </div>
      <button
        type="button"
        :class="[navItem, rail && navRail]"
        :aria-expanded="String(!rail)"
        aria-controls="sidebar"
        data-sidebar-toggle
        @click="rail = !rail"
      >
        <FaIcon :icon="rail ? 'angles-right' : 'angles-left'" :class="navIcon" aria-hidden="true" />
        <span :class="rail && 'sr-only'">{{ toggleLabel }}</span>
        <HoverLabel v-if="rail">{{ toggleLabel }}</HoverLabel>
      </button>
    </div>
  </aside>
</template>
