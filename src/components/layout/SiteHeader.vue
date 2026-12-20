<script setup>
/**
 * The site header: logo and pages (the theme is in the footer). On phones: a hamburger at the top left for the menu (the pages) and, on
 * a page with the tracker's Settings (route meta.settings), a gear at the top right for them, where people look for
 * settings first; the floating Settings button stays for reach further down. It sticks to the top, hides while
 * scrolling down and comes back on any scroll up (useHeadroom), so the pages stay in reach further down the page.
 */
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import CountBadge from '../ui/CountBadge.vue';
import { navLinks, SITE_NAME } from '../../router.js';
import { useHeadroom } from '../../composables/useHeadroom.js';
import WipBadge from '../ui/WipBadge.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const store = useTrackerStore();
const route = useRoute();
// The tracker page (and its admin twin) has the Settings drawer; the gear shows only there.
const hasSettings = computed(() => !!route.meta.settings);
const el = ref(null);
const { hidden, reveal } = useHeadroom(el);

</script>

<template>
  <header
    ref="el"
    class="sticky top-0 z-20 border-b border-line bg-surface transition-[translate] duration-200 ease-out"
    :class="{ '-translate-y-full': hidden }"
    data-site-header
    @focusin="reveal"
  >
    <div class="wrap flex h-14 items-center gap-x-6 max-sm:gap-x-2">
      <!-- Phones: the hamburger first, top left, opening the menu from that side (Settings is the gear, bottom right). -->
      <button
        type="button"
        class="-ml-2.5 flex size-11 items-center justify-center rounded-ctl text-ink sm:hidden"
        aria-label="Menu"
        aria-haspopup="dialog"
        :aria-expanded="String(store.menuOpen)"
        @click="store.menuOpen = true"
      >
        <FaIcon icon="bars" class="text-xl" />
      </button>
      <RouterLink to="/" class="flex items-center gap-2.5 pointer-coarse:py-2 font-display text-xl font-semibold text-ink">
        <svg viewBox="0 0 32 32" class="size-7" aria-hidden="true">
          <rect width="32" height="32" rx="8" class="fill-ink" />
          <path d="M16 6l8.5 8.5L16 26 7.5 14.5z" class="fill-accent-rail" />
          <path d="M7.5 14.5h17M16 6l-3.5 8.5L16 26l3.5-11.5z" fill="none" class="stroke-ink" stroke-width="1.3" />
        </svg>
        {{ SITE_NAME }}
      </RouterLink>

      <!-- Phones: the pages and theme are in the menu (MobileMenu), opened here. -->
      <nav aria-label="Main" class="flex gap-1 max-sm:hidden">
        <RouterLink
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          class="flex shrink-0 items-center gap-1.5 rounded-ctl px-3 py-1.5 text-[14.5px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
          active-class="bg-raised !text-ink"
        >
          {{ link.meta.nav }}
          <WipBadge v-if="link.meta.wip" small />
        </RouterLink>
      </nav>

      <button
        v-if="hasSettings"
        type="button"
        class="relative -mr-2.5 ml-auto flex size-11 items-center justify-center rounded-ctl text-ink sm:hidden"
        aria-label="Settings"
        aria-haspopup="dialog"
        :aria-expanded="String(store.toolsOpen)"
        data-header-settings
        @click="store.openTools()"
      >
        <FaIcon icon="gear" class="text-xl" />
        <CountBadge v-if="store.activeFilters" inset :count="store.activeFilters" :label="`${store.activeFilters} filters on`" />
      </button>
    </div>
  </header>
</template>
